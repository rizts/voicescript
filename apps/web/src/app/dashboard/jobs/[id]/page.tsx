'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  UserPlus, 
  Mic, 
  FileText, 
  CreditCard,
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Upload,
  ChevronRight,
  Cpu,
  RefreshCw,
  Mic2,
  Users
} from 'lucide-react';
import { api, Job, Editor, Reporter } from '@/lib/api';
import { clsx } from 'clsx';
import { format } from 'date-fns';
import { toast } from 'sonner';

export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [job, setJob] = useState<Job | null>(null);
  const [editors, setEditors] = useState<Editor[]>([]);
  const [reporters, setReporters] = useState<Reporter[]>([]);
  const [payment, setPayment] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'details' | 'transcript' | 'payment'>('details');

  const fetchData = useCallback(async () => {
    try {
      const jobData = await api.getJob(id);
      setJob(jobData);
      
      const editorList = await api.getEditors();
      setEditors(editorList);

      const reporterList = await api.getReporters();
      setReporters(reporterList);

      if (jobData.assignments?.[0]) {
        try {
          const paymentData = await api.getPayment(id);
          setPayment(paymentData);
        } catch (e) {
          // Payment might not be available yet
        }
      }
    } catch (error) {
      console.error('Failed to fetch data', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAction = async (name: string, promise: Promise<any>) => {
    setActionLoading(name);
    try {
      await promise;
      await fetchData();
      toast.success('Action successful');
    } catch (error: any) {
      toast.error(error.message || 'Action failed');
    } finally {
      setActionLoading(null);
    }
  };

  const handleUploadAudio = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setActionLoading('upload');
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3010/api'}/jobs/${id}/upload`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      await fetchData();
      toast.success('Audio file uploaded successfully');
    } catch (error: any) {
      toast.error(error.message || 'Upload failed');
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
        <p className="text-gray-500 font-medium">Loading case details...</p>
      </div>
    );
  }

  if (!job) return <div>Job not found</div>;

  const StatusBadge = ({ status }: { status: string }) => {
    const colors: Record<string, string> = {
      NEW: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
      ASSIGNED: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
      TRANSCRIBED: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
      REVIEWED: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400',
      COMPLETED: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    };
    return (
      <span className={clsx("badge px-4 py-1 text-sm", colors[status] || 'bg-gray-100 text-gray-700')}>
        {status}
      </span>
    );
  };

  const assignment = job.assignments?.[0];

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <button onClick={() => router.back()} className="flex items-center gap-1 text-gray-500 hover:text-indigo-600 text-sm mb-2 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <div className="flex items-center gap-4">
            <h1 className="text-3xl font-extrabold tracking-tight">{job.case_name}</h1>
            <StatusBadge status={job.status} />
          </div>
          <div className="flex items-center gap-4 text-gray-500 text-sm">
            <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {format(new Date(job.created_at), 'MMMM dd, yyyy')}</span>
            <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {job.duration_minutes} Minutes</span>
            <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {job.location_type} {job.city && `(${job.city})`}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {job.status === 'NEW' && (
            <div className="flex gap-2">
              {!job.audio_url && (
                <label className={clsx(
                  "btn-secondary cursor-pointer flex items-center gap-2",
                  actionLoading === 'upload' && "opacity-50 pointer-events-none"
                )}>
                  {actionLoading === 'upload' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  Upload Audio
                  <input 
                    type="file" 
                    className="hidden" 
                    accept="audio/*" 
                    onChange={handleUploadAudio}
                    disabled={!!actionLoading}
                  />
                </label>
              )}
              <div className="flex items-center gap-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-3 py-1">
                <select 
                  onChange={(e) => handleAction('assign-reporter-manual', api.assignReporterManual(job.id, e.target.value))}
                  className="bg-transparent border-none outline-none text-sm font-medium pr-8"
                  defaultValue=""
                  disabled={!!actionLoading}
                >
                  <option value="" disabled>Manual Selection...</option>
                  {reporters.filter(r => r.is_available).map(r => (
                    <option key={r.id} value={r.id}>{r.name} ({r.city})</option>
                  ))}
                </select>
              </div>
              <button 
                onClick={() => handleAction('assign-reporter', api.assignReporter(job.id))}
                disabled={!!actionLoading}
                className="btn-primary"
              >
                {actionLoading === 'assign-reporter' ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
                Auto Assign
              </button>
            </div>
          )}

          {job.status === 'ASSIGNED' && (
            <button 
              onClick={() => handleAction('transcribe', api.transcribe(job.id))}
              disabled={!!actionLoading}
              className="btn-primary"
            >
              {actionLoading === 'transcribe' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mic className="w-4 h-4" />}
              Start AI Transcription
            </button>
          )}

          {job.status === 'TRANSCRIBED' && (
            <div className="flex gap-2">
              <button 
                onClick={() => handleAction('summarize', api.summarize(job.id))}
                disabled={!!actionLoading}
                className="btn-secondary"
              >
                {actionLoading === 'summarize' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Cpu className="w-4 h-4" />}
                {job.summary ? 'Regenerate Summary' : 'AI Summary'}
              </button>
              <button 
                onClick={() => handleAction('review', api.updateJobStatus(job.id, 'REVIEWED'))}
                disabled={!!actionLoading}
                className="btn-primary"
              >
                {actionLoading === 'review' ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                Mark as Reviewed
              </button>
            </div>
          )}

          {job.status === 'REVIEWED' && (
            <button 
              onClick={() => handleAction('complete', api.updateJobStatus(job.id, 'COMPLETED'))}
              disabled={!!actionLoading}
              className="btn-primary bg-green-600 hover:bg-green-700 shadow-green-500/20"
            >
              {actionLoading === 'complete' ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
              Complete Job
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-100 dark:border-gray-800">
        {[
          { id: 'details', label: 'Case Details', icon: FileText },
          { id: 'transcript', label: 'Transcript & AI', icon: Mic },
          { id: 'payment', label: 'Payment Summary', icon: CreditCard },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={clsx(
              "flex items-center gap-2 px-6 py-4 text-sm font-bold border-b-2 transition-all",
              activeTab === tab.id 
                ? "border-indigo-600 text-indigo-600" 
                : "border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            )}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {activeTab === 'details' && (
            <div className="space-y-6">
              <div className="glass-card p-8">
                <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-indigo-500" /> Case Overview
                </h3>
                <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-gray-400 uppercase">Case Reference</p>
                    <p className="font-semibold text-lg">{job.id.split('-')[0].toUpperCase()}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-gray-400 uppercase">Status</p>
                    <div className="flex items-center gap-2">
                       <StatusBadge status={job.status} />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-gray-400 uppercase">Created On</p>
                    <p className="font-medium">{format(new Date(job.created_at), 'PPP')}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-gray-400 uppercase">Last Updated</p>
                    <p className="font-medium text-gray-500">{format(new Date(job.updated_at), 'PPP')}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-gray-400 uppercase">Audio Recording</p>
                    <div className="flex items-center gap-2">
                       {job.audio_url ? (
                         <span className="text-green-600 flex items-center gap-1 font-bold text-sm">
                           <CheckCircle2 className="w-4 h-4" /> Uploaded
                         </span>
                       ) : (
                         <span className="text-red-500 flex items-center gap-1 font-bold text-sm">
                           <AlertCircle className="w-4 h-4" /> Not Available
                         </span>
                       )}
                    </div>
                  </div>
                </div>
              </div>

              {assignment && (
                <div className="glass-card p-8 bg-indigo-50/30 dark:bg-indigo-900/10 border-indigo-100 dark:border-indigo-900/30">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-bold flex items-center gap-2">
                      <UserPlus className="w-5 h-5 text-indigo-600" /> Staff Assignment
                    </h3>
                    <StatusBadge status="ASSIGNED" />
                  </div>
                  <div className="space-y-6">
                    <div className="flex items-center gap-4 bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                      <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/50 rounded-full flex items-center justify-center text-indigo-600 font-bold text-lg">
                        {assignment.reporter.name[0]}
                      </div>
                      <div className="flex-1">
                        <p className="text-xs font-bold text-indigo-600 uppercase">Court Reporter</p>
                        <p className="font-bold text-lg">{assignment.reporter.name}</p>
                        <p className="text-sm text-gray-500">{assignment.reporter.city} • IDR {assignment.reporter.rate_per_minute}/min</p>
                      </div>
                      {assignment.assignment_note && (
                        <div className="badge bg-indigo-100 text-indigo-700 px-3 py-1">
                          {assignment.assignment_note}
                        </div>
                      )}
                    </div>

                    {assignment.editor ? (
                      <div className="flex items-center gap-4 bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 animate-in zoom-in-95 duration-300">
                        <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/50 rounded-full flex items-center justify-center text-emerald-600 font-bold text-lg">
                          {assignment.editor.name[0]}
                        </div>
                        <div className="flex-1">
                          <p className="text-xs font-bold text-emerald-600 uppercase">Proof Editor</p>
                          <p className="font-bold text-lg">{assignment.editor.name}</p>
                          <p className="text-sm text-gray-500">Flat Fee: IDR {assignment.editor.fee_per_job}</p>
                        </div>
                        <div className="badge bg-emerald-100 text-emerald-700 px-3 py-1">
                          Assigned
                        </div>
                      </div>
                    ) : job.status === 'TRANSCRIBED' ? (
                        <div className="p-6 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-2xl bg-gray-50/50 dark:bg-gray-800/30 flex flex-col items-center gap-4 text-center">
                          <div className="space-y-1">
                            <p className="font-bold">Assign an Editor</p>
                            <p className="text-sm text-gray-500">A transcript is ready for review. Select an editor to proceed.</p>
                          </div>
                          <select 
                            onChange={(e) => handleAction('assign-editor', api.assignEditor(job.id, e.target.value))}
                            className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 rounded-lg px-4 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
                            defaultValue=""
                          >
                            <option value="" disabled>Select Editor...</option>
                            {editors.map(e => (
                              <option key={e.id} value={e.id}>{e.name} (IDR {e.fee_per_job})</option>
                            ))}
                          </select>
                        </div>
                    ) : (
                      <div className="p-4 border border-dashed border-gray-200 dark:border-gray-700 rounded-2xl flex items-center gap-3 text-gray-400">
                        <UserPlus className="w-5 h-5" />
                        <p className="text-sm">Editor will be assigned after transcription.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'transcript' && (
            <div className="space-y-6 animate-in fade-in duration-500">
              {job.transcript ? (
                <>
                  <div className="glass-card p-8 bg-indigo-900 text-indigo-50 shadow-indigo-900/20">
                    <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                       <Cpu className="w-5 h-5" /> AI Summary
                    </h3>
                    {job.summary ? (
                      <p className="leading-relaxed font-medium italic">&quot;{job.summary}&quot;</p>
                    ) : (
                      <div className="flex flex-col items-center py-6 gap-4">
                        <p className="text-indigo-300">No summary generated yet.</p>
                        <button 
                          onClick={() => handleAction('summarize', api.summarize(job.id))}
                          disabled={!!actionLoading}
                          className="bg-white text-indigo-900 px-4 py-2 rounded-xl font-bold hover:bg-indigo-100 transition-colors"
                        >
                          Generate Summary
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="glass-card p-8 space-y-4">
                    <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-4">
                      <h3 className="text-lg font-bold flex items-center gap-2">
                        <Mic className="w-5 h-5 text-indigo-500" /> Full Transcript
                      </h3>
                      <button className="btn-secondary py-1.5 px-3 text-xs">Copy Text</button>
                    </div>
                    <pre className="whitespace-pre-wrap font-sans text-gray-700 dark:text-gray-300 leading-relaxed bg-gray-50/50 dark:bg-gray-900/50 p-6 rounded-2xl border border-gray-100 dark:border-gray-800 max-h-[600px] overflow-y-auto">
                      {job.transcript}
                    </pre>
                  </div>
                </>
              ) : (
                <div className="glass-card p-12 flex flex-col items-center text-center gap-6">
                  <div className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center text-gray-400">
                    <Mic className="w-10 h-10" />
                  </div>
                  <div className="space-y-2 max-w-md">
                    <h3 className="text-xl font-bold">Transcription Pending</h3>
                    <p className="text-gray-500">Wait for the court reporter to finish the physical session, then click the button above to start AI transcription.</p>
                  </div>
                  <button 
                     disabled={job.status !== 'ASSIGNED' || !!actionLoading}
                     onClick={() => handleAction('transcribe', api.transcribe(job.id))}
                     className="btn-primary"
                  >
                    Start AI Processing
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'payment' && (
            <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
              {payment ? (
                <div className="glass-card overflow-hidden">
                  <div className={clsx(
                    "p-8 text-white flex justify-between items-center",
                    payment.is_finalized ? "bg-green-600" : "bg-indigo-600"
                  )}>
                    <div className="space-y-1">
                       <p className="text-indigo-100 dark:text-gray-300 text-xs font-bold uppercase tracking-wider">Total Payout</p>
                       <h2 className="text-4xl font-extrabold">IDR {payment.total_payout.toLocaleString()}</h2>
                    </div>
                    <div className="text-right">
                       <div className="badge bg-white/20 text-white border border-white/30 backdrop-blur-sm px-4 py-1.5">
                         {payment.is_finalized ? 'FINALIZED' : 'ESTIMATED PREVIEW'}
                       </div>
                       <p className="text-xs mt-2 opacity-80 italic">Calculated based on duration & rates</p>
                    </div>
                  </div>

                  <div className="p-8 space-y-8">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="p-6 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-100 dark:border-gray-800 space-y-4">
                           <div className="flex items-center gap-2 text-indigo-600 font-bold">
                             <Mic2 className="w-4 h-4" /> Reporter Fee
                           </div>
                           <div className="flex justify-between items-baseline">
                             <p className="text-gray-500 text-sm">{payment.reporter.name} ({job.duration_minutes}m × {payment.reporter.rate_per_minute})</p>
                           </div>
                           <p className="text-2xl font-bold">IDR {payment.reporter.payout.toLocaleString()}</p>
                        </div>

                        {payment.editor ? (
                          <div className="p-6 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-100 dark:border-gray-800 space-y-4">
                             <div className="flex items-center gap-2 text-emerald-600 font-bold">
                               <Users className="w-4 h-4" /> Editor Fee
                             </div>
                             <div className="flex justify-between items-baseline">
                               <p className="text-gray-500 text-sm">{payment.editor.name} (Flat Fee)</p>
                             </div>
                             <p className="text-2xl font-bold">IDR {payment.editor.payout.toLocaleString()}</p>
                          </div>
                        ) : (
                          <div className="p-6 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-2xl flex flex-col items-center justify-center text-center text-gray-400 gap-2">
                             <AlertCircle className="w-6 h-6 opacity-50" />
                             <p className="text-xs font-bold uppercase">No Editor Assigned</p>
                          </div>
                        )}
                     </div>

                     <div className="border-t border-gray-100 dark:border-gray-800 pt-8 flex items-center gap-3 text-sm text-gray-500">
                        <InfoIcon className="w-4 h-4" />
                        <p>Payments are finalized only when the case status is set to COMPLETED. Current rates are pulled directly from the linked reporter/editor profiles.</p>
                     </div>
                  </div>
                </div>
              ) : (
                <div className="glass-card p-12 text-center text-gray-500 flex flex-col items-center gap-4">
                  <CreditCard className="w-12 h-12 opacity-20" />
                  <p>Assignments must be made before payment breakdown is available.</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sidebar info */}
        <div className="space-y-6">
           <div className="glass-card p-6 space-y-6">
              <h4 className="font-bold border-b border-gray-100 dark:border-gray-800 pb-4">Workflow Steps</h4>
              <ul className="space-y-4">
                 {[
                   { label: 'Register Case', desc: 'Case details recorded', done: true },
                   { label: 'Assign Reporter', desc: 'Matching logic applied', done: !!assignment },
                   { label: 'Transcribe Session', desc: 'AI transcription processing', done: !!job.transcript },
                   { label: 'Assign & Review', desc: 'Proofing by editor', done: job.status === 'REVIEWED' || job.status === 'COMPLETED' },
                   { label: 'Finalize Payment', desc: 'Payouts recorded', done: job.status === 'COMPLETED' },
                 ].map((step, i) => (
                   <li key={i} className="flex gap-3">
                      <div className={clsx(
                        "w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold",
                        step.done ? "bg-green-500 text-white" : "bg-gray-100 dark:bg-gray-800 text-gray-400"
                      )}>
                        {step.done ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
                      </div>
                      <div className="space-y-0.5">
                        <p className={clsx("text-sm font-bold", step.done ? "text-gray-900 dark:text-white" : "text-gray-400")}>{step.label}</p>
                        <p className="text-xs text-gray-500">{step.desc}</p>
                      </div>
                   </li>
                 ))}
              </ul>
           </div>
        </div>
      </div>
    </div>
  );
}

function InfoIcon(props: any) {
  return (
    <svg 
      {...props}
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </svg>
  );
}
