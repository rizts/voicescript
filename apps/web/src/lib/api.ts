const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3010/api';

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

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'REPORTER' | 'EDITOR';
  reporter?: Reporter;
  editor?: Editor;
}

async function fetcher<T>(url: string, options?: RequestInit): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('voicescript_token') : null;
  
  const response = await fetch(`${API_BASE_URL}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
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
  // Auth
  login: (data: any) => fetcher<{ token: string; user: User }>('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  register: (data: any) => fetcher<{ token: string; user: User }>('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  me: () => fetcher<User>('/auth/me'),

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

  // Assignments
  assignReporter: (id: string) => fetcher<any>(`/jobs/${id}/assign-reporter`, { method: 'POST', body: JSON.stringify({}) }),
  assignReporterManual: (id: string, reporter_id: string) => fetcher<any>(`/jobs/${id}/assign-reporter-manual`, { method: 'POST', body: JSON.stringify({ reporter_id }) }),
  assignEditor: (id: string, editor_id: string) => fetcher<any>(`/jobs/${id}/assign-editor`, { method: 'POST', body: JSON.stringify({ editor_id }) }),

  // Payment
  getPayment: (id: string) => fetcher<any>(`/jobs/${id}/payment`),

  // AI
  transcribe: (id: string) => fetcher<Job>(`/jobs/${id}/transcribe`, { method: 'POST', body: JSON.stringify({}) }),
  summarize: (id: string) => fetcher<Job>(`/jobs/${id}/summarize`, { method: 'POST', body: JSON.stringify({}) }),

  // Entities
  getReporters: () => fetcher<Reporter[]>('/reporters'),
  getEditors: () => fetcher<Editor[]>('/editors'),
  
  // Users (Admin only)
  getUsers: () => fetcher<User[]>('/users'),
  createUser: (data: any) => fetcher<User>('/users', { method: 'POST', body: JSON.stringify(data) }),
  updateUser: (id: string, data: any) => fetcher<User>(`/users/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteUser: (id: string) => fetcher<any>(`/users/${id}`, { method: 'DELETE' }),
};
