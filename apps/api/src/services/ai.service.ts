import { PrismaClient } from '@prisma/client';
import { JOB_STATUS } from '../types/job';

export class AIService {
  private mockMode: boolean;

  constructor(private prisma: PrismaClient) {
    this.mockMode = process.env.AI_MOCK_MODE === 'true';
  }

  /**
   * Transcribe a job
   */
  async transcribeJob(jobId: string) {
    const job = await this.prisma.job.findUnique({
      where: { id: jobId },
    });

    if (!job) throw new Error('JOB_NOT_FOUND');
    if (job.status !== JOB_STATUS.ASSIGNED) {
      throw new Error('INVALID_JOB_STATUS_FOR_TRANCRIPTION');
    }
    if (!job.audio_url) {
      throw new Error('NO_AUDIO_FILE');
    }

    let transcript = '';

    if (this.mockMode) {
      // simulate delay
      await new Promise((resolve) => setTimeout(resolve, 1000));
      transcript = `TRANSCRIPT — Case: ${job.case_name}
Duration: ${job.duration_minutes} minutes
Date: ${new Date().toLocaleDateString()}

EXAMINATION BY COUNSEL:
Q: Please state your full name for the record.
A: Witness Name
Q: Were you present at the incident on ${new Date().toLocaleDateString()}?
A: Yes, I was present. I saw everything clearly from the hallway.
Q: Can you describe what you saw?
A: I saw a person in a red jacket running towards the exit.
Q: And did you notice anything else?
A: Yes, they were carrying a small black bag. 
[End of Transcript]`;
    } else {
      // Placeholder for real AI integration
      throw new Error('REAL_AI_NOT_IMPLEMENTED');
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
   * Summarize a transcript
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
      // simulate delay
      await new Promise((resolve) => setTimeout(resolve, 1000));
      summary = `The witness confirmed their presence at the incident and identified a person in a red jacket carrying a black bag running towards the exit. The observation was made from the hallway.`;
    } else {
      // Placeholder for real AI integration
      throw new Error('REAL_AI_NOT_IMPLEMENTED');
    }

    return this.prisma.job.update({
      where: { id: jobId },
      data: { summary },
    });
  }
}
