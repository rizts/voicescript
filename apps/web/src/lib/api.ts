const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export interface Job {
  id: string;
  case_name: string;
  duration_minutes: number;
  city?: string;
  location_type: 'PHYSICAL' | 'REMOTE';
  status: string;
  transcript?: string;
  summary?: string;
  audio_url?: string;
  created_at: string;
  updated_at: string;
  assignments?: JobAssignment[];
}

export interface JobAssignment {
  id: string;
  job_id: string;
  reporter_id: string;
  editor_id?: string;
  assigned_at: string;
  reporter_payout?: number;
  editor_payout?: number;
  assignment_note?: string;
  reporter: Reporter;
  editor?: Editor;
}

export interface Reporter {
  id: string;
  name: string;
  city: string;
  is_available: boolean;
  rate_per_minute: number;
}

export interface Editor {
  id: string;
  name: string;
  fee_per_job: number;
}

async function fetcher<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error?.message || 'Something went wrong');
  }

  return data.data;
}

export const api = {
  // Jobs
  getJobs: (params?: { status?: string; page?: number; limit?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.status) searchParams.append('status', params.status);
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    return fetcher<{ items: Job[]; meta: { total: number; page: number; limit: number } }>(`/jobs?${searchParams.toString()}`);
  },
  getJob: (id: string) => fetcher<Job>(`/jobs/${id}`),
  createJob: (data: Partial<Job>) => fetcher<Job>('/jobs', { method: 'POST', body: JSON.stringify(data) }),
  updateJobStatus: (id: string, status: string) => fetcher<Job>(`/jobs/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  uploadAudio: (id: string, audio_url: string) => fetcher<Job>(`/jobs/${id}`, { 
    method: 'PATCH', 
    headers: { 'X-HTTP-Method-Override': 'PATCH' }, // Standardize for safety
    body: JSON.stringify({ audio_url }) 
  }),

  // Assignments
  assignReporter: (id: string) => fetcher<any>(`/jobs/${id}/assign-reporter`, { method: 'POST', body: JSON.stringify({}) }),
  assignEditor: (id: string, editor_id: string) => fetcher<any>(`/jobs/${id}/assign-editor`, { method: 'POST', body: JSON.stringify({ editor_id }) }),

  // Payment
  getPayment: (id: string) => fetcher<any>(`/jobs/${id}/payment`),

  // AI
  transcribe: (id: string) => fetcher<Job>(`/jobs/${id}/transcribe`, { method: 'POST', body: JSON.stringify({}) }),
  summarize: (id: string) => fetcher<Job>(`/jobs/${id}/summarize`, { method: 'POST', body: JSON.stringify({}) }),

  // Entities
  getReporters: () => fetcher<Reporter[]>('/reporters'),
  getEditors: () => fetcher<Editor[]>('/editors'),
};
