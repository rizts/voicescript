import { PrismaClient } from '@prisma/client';
import { JOB_STATUS } from '../types/job';
import Groq from 'groq-sdk';
import fs from 'fs';
import path from 'path';

export class AIService {
  private groq: Groq | null = null;
  private mockMode: boolean = false;

  constructor(private prisma: PrismaClient) {
    const apiKey = process.env.GROQ_API_KEY;
    this.mockMode = process.env.AI_MOCK_MODE === 'true';

    if (apiKey) {
      this.groq = new Groq({ apiKey });
    }
  }

  /**
   * Transcribe a job's audio using Groq Whisper API
   */
  async transcribeJob(jobId: string) {
    const job = await this.prisma.job.findUnique({
      where: { id: jobId },
    });

    if (!job) throw new Error('JOB_NOT_FOUND');
    if (job.status !== JOB_STATUS.ASSIGNED) {
      throw new Error('INVALID_JOB_STATUS_FOR_TRANCRIPTION');
    }

    let transcript = '';

    if (this.mockMode) {
      // Realistic mock — simulates a delay
      await new Promise((resolve) => setTimeout(resolve, 2000));
      transcript = this.getRealisticMockTranscript(job);
    } else {
      // Real transcription via Groq Whisper
      if (!job.audio_url) {
        throw new Error('NO_AUDIO_FILE');
      }
      if (!fs.existsSync(job.audio_url)) {
        throw new Error('AUDIO_FILE_NOT_FOUND_ON_DISK');
      }
      if (!this.groq) {
        throw new Error('GROQ_API_KEY_MISSING');
      }

      try {
        const audioStream = fs.createReadStream(job.audio_url);
        const fileName = path.basename(job.audio_url);

        const transcription = await this.groq.audio.transcriptions.create({
          file: audioStream,
          model: 'whisper-large-v3',
          response_format: 'text',
          prompt: `This is a court proceeding transcript for case: ${job.case_name}. Please transcribe accurately using legal terminology.`,
        } as any);

        transcript = typeof transcription === 'string'
          ? transcription
          : (transcription as any).text ?? '';

        if (!transcript) {
          throw new Error('EMPTY_TRANSCRIPT_RETURNED');
        }
      } catch (error: any) {
        console.error('Groq Transcription Error:', error.message);
        throw new Error(`AI_TRANSCRIPTION_FAILED: ${error.message}`);
      }
    }

    return this.prisma.job.update({
      where: { id: jobId },
      data: {
        transcript,
        status: JOB_STATUS.TRANSCRIBED,
      },
    });
  }

  /**
   * Summarize a transcript using Groq LLaMA
   */
  async summarizeTranscript(jobId: string) {
    const job = await this.prisma.job.findUnique({
      where: { id: jobId },
    });

    if (!job) throw new Error('JOB_NOT_FOUND');
    if (!job.transcript) {
      throw new Error('NO_TRANSCRIPT_FOUND');
    }

    let summary = '';

    if (this.mockMode) {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      summary = this.getMockSummary(job.case_name);
    } else {
      if (!this.groq) {
        throw new Error('GROQ_API_KEY_MISSING');
      }

      try {
        const completion = await this.groq.chat.completions.create({
          model: 'llama-3.3-70b-versatile',
          messages: [
            {
              role: 'system',
              content:
                'You are a legal document analyst. Summarize the provided court transcript concisely in 2-4 sentences, highlighting the key testimonies, legal arguments, and outcomes.',
            },
            {
              role: 'user',
              content: `Summarize the following court transcript for case "${job.case_name}":\n\n${job.transcript}`,
            },
          ],
          max_tokens: 512,
          temperature: 0.3,
        });

        summary = completion.choices[0]?.message?.content?.trim() ?? '';

        if (!summary) {
          throw new Error('EMPTY_SUMMARY_RETURNED');
        }
      } catch (error: any) {
        console.error('Groq Summary Error:', error.message);
        throw new Error(`AI_SUMMARY_FAILED: ${error.message}`);
      }
    }

    return this.prisma.job.update({
      where: { id: jobId },
      data: { summary },
    });
  }

  // ---------------------------------------------------------------------------
  // Private helpers
  // ---------------------------------------------------------------------------

  private getRealisticMockTranscript(job: any): string {
    const date = new Date().toLocaleDateString('en-US', { dateStyle: 'full' });
    const witnessSurname = ['Wijaya', 'Santoso', 'Rahardjo', 'Kusuma'][Math.floor(Math.random() * 4)];

    return `TRANSCRIPT OF PROCEEDINGS
CASE NAME: ${job.case_name}
REFERENCE ID: ${job.id.substring(0, 8).toUpperCase()}
DATE: ${date}
DURATION: ${job.duration_minutes} minutes
LOCATION: ${job.location_type}${job.city ? ` — ${job.city}` : ''}

═══════════════════════════════════════════════

THE COURT: The court is now in session. Good morning. This is the matter of ${job.case_name}.
  Please be seated. Counsel, are the parties ready?

MR. HARTONO (Plaintiff's Counsel): Ready, Your Honor.

MS. PRAMESTI (Defense Counsel): Ready, Your Honor.

THE COURT: Very well. We will proceed with the examination of the witness.
  Please state your full name for the record.

THE WITNESS: My name is Hendra ${witnessSurname}.

THE COURT: Thank you, Mr. ${witnessSurname}. You have been previously sworn. Do you understand
  that you remain under oath?

THE WITNESS: Yes, Your Honor.

EXAMINATION BY MR. HARTONO:

Q: Mr. ${witnessSurname}, please describe your relationship to the plaintiff.
A: I was a business partner of the plaintiff for approximately three years.

Q: During that time, were you present at the meeting on the date in question?
A: Yes, I was present. I attended the entire meeting from start to finish.

Q: And what occurred at that meeting?
A: The defendant proposed an amendment to the original contract terms. We reviewed the
  documents and discussed the financial implications at length.

Q: Were those amendments agreed upon by all parties?
A: No. The plaintiff raised significant objections to clause 7(b) relating to profit sharing.

MR. HARTONO: Your Honor, I'd like to introduce Plaintiff's Exhibit 14 — the signed
  meeting minutes.

THE COURT: Any objection from the defense?

MS. PRAMESTI: No objection, Your Honor.

THE COURT: Plaintiff's Exhibit 14 is admitted.

CROSS-EXAMINATION BY MS. PRAMESTI:

Q: Mr. ${witnessSurname}, you said you attended "the entire meeting." Did you step out at any point?
A: I... may have briefly stepped out to take a phone call. Perhaps five minutes.

Q: So it is possible that discussions occurred during those five minutes that you were
  not present for?
A: I suppose it is possible, yes.

MS. PRAMESTI: No further questions, Your Honor.

THE COURT: Thank you, Mr. ${witnessSurname}. You may step down. We will take a 15-minute recess
  before proceeding with the next witness.

[END OF TRANSCRIPT EXCERPT — ${job.duration_minutes} MINUTES TOTAL]`;
  }

  private getMockSummary(caseName: string): string {
    return `In the proceedings for "${caseName}", key witness testimony was presented regarding a disputed contract amendment. The witness confirmed attendance at the meeting in question but acknowledged a brief absence during which critical discussions may have occurred. The plaintiff's counsel introduced exhibit evidence (meeting minutes) which was admitted without objection. Cross-examination revealed potential gaps in the witness's account, raising questions about the completeness of their testimony.`;
  }
}
