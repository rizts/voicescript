'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  Briefcase, 
  CheckCircle2, 
  Clock, 
  ListTodo,
  Plus,
  Search,
  ChevronRight,
  TrendingUp,
  MapPin,
  Mic2
} from 'lucide-react';
import { api, Job } from '@/lib/api';
import { clsx } from 'clsx';
import { format } from 'date-fns';

export default function DashboardPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    new: 0,
    active: 0,
    completed: 0
  });

  useEffect(() => {
    async function fetchData() {
      try {
        const response = await api.getJobs({ limit: 5 });
        setJobs(response.items);
        
        // Mock stats calculation (in a real app, these would come from an endpoint)
        const allJobs = await api.getJobs({ limit: 100 });
        setStats({
          total: allJobs.meta.total,
          new: allJobs.items.filter(j => j.status === 'NEW').length,
          active: allJobs.items.filter(j => j.status !== 'NEW' && j.status !== 'COMPLETED').length,
          completed: allJobs.items.filter(j => j.status === 'COMPLETED').length
        });
      } catch (error) {
        console.error('Failed to fetch jobs', error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const StatusBadge = ({ status }: { status: string }) => {
    const colors: Record<string, string> = {
      NEW: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
      ASSIGNED: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
      TRANSCRIBED: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
      REVIEWED: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400',
      COMPLETED: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    };
    return (
      <span className={clsx("badge", colors[status] || 'bg-gray-100 text-gray-700')}>
        {status}
      </span>
    );
  };

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Jobs', value: stats.total, icon: Briefcase, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20' },
          { label: 'New Jobs', value: stats.new, icon: ListTodo, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-900/20' },
          { label: 'In Progress', value: stats.active, icon: Clock, color: 'text-indigo-500', bg: 'bg-indigo-50 dark:bg-indigo-900/20' },
          { label: 'Completed', value: stats.completed, icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-900/20' },
        ].map((stat) => (
          <div key={stat.label} className="glass-card p-6 flex items-center justify-between group hover:border-indigo-500/30 transition-colors">
            <div>
              <p className="text-gray-500 text-sm font-medium">{stat.label}</p>
              <h3 className="text-2xl font-bold mt-1">{stat.value}</h3>
            </div>
            <div className={clsx("w-12 h-12 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform", stat.bg)}>
              <stat.icon className={clsx("w-6 h-6", stat.color)} />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Jobs Table */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-500" />
              Recent Jobs
            </h2>
            <Link href="/dashboard/jobs" className="text-indigo-600 text-sm font-medium hover:underline flex items-center gap-1">
              View All <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="glass-card overflow-hidden">
            {loading ? (
              <div className="p-8 text-center text-gray-500">Loading jobs...</div>
            ) : jobs.length === 0 ? (
              <div className="p-8 text-center text-gray-500">No jobs found.</div>
            ) : (
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-100 dark:border-gray-800">
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Case Name</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Details</th>
                    <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {jobs.map((job) => (
                    <tr key={job.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="font-semibold text-gray-900 dark:text-white">{job.case_name}</div>
                        <div className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {format(new Date(job.created_at), 'MMM dd, yyyy')}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={job.status} />
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1">
                          <div className="text-xs flex items-center gap-1 text-gray-500">
                            <MapPin className="w-3 h-3" /> {job.location_type} {job.city && `— ${job.city}`}
                          </div>
                          <div className="text-xs flex items-center gap-1 text-gray-500">
                            <Clock className="w-3 h-3" /> {job.duration_minutes} min
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link href={`/dashboard/jobs/${job.id}`} className="btn-secondary py-1.5 px-3 text-sm inline-flex">
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Quick Actions & Search */}
        <div className="space-y-6">
          <div className="glass-card p-6 space-y-4">
            <h2 className="font-bold text-lg">Quick Actions</h2>
            <div className="space-y-2">
              <Link href="/dashboard/jobs/new" className="btn-primary w-full justify-center">
                <Plus className="w-4 h-4" /> Create New Job
              </Link>
              <button className="btn-secondary w-full justify-center">
                <Mic2 className="w-4 h-4" /> View Reporters
              </button>
            </div>
          </div>

          <div className="glass-card p-6 space-y-4">
            <h2 className="font-bold text-lg">Search</h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Find a case..."
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-gray-50 dark:bg-gray-900 border-gray-100 dark:border-gray-800 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
