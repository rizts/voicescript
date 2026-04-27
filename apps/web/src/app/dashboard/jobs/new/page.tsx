'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Briefcase, 
  Clock, 
  MapPin, 
  Save,
  Globe,
  Building2
} from 'lucide-react';
import { api } from '@/lib/api';
import Link from 'next/link';
import { clsx } from 'clsx';

export default function CreateJobPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    case_name: '',
    duration_minutes: 60,
    location_type: 'REMOTE' as 'REMOTE' | 'PHYSICAL',
    city: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const job = await api.createJob(formData);
      router.push(`/dashboard/jobs/${job.id}`);
    } catch (error: any) {
      alert(error.message || 'Failed to create job');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <Link href="/dashboard" className="flex items-center gap-2 text-gray-500 hover:text-indigo-600 transition-colors group">
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        Back to Dashboard
      </Link>

      <div className="glass-card p-8 space-y-8">
        <div className="flex items-center gap-4 border-b border-gray-100 dark:border-gray-800 pb-6">
          <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold">Register New Job</h2>
            <p className="text-gray-500 text-sm">Fill in the case details to get started.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Case Name</label>
            <div className="relative">
              <input 
                required
                minLength={3}
                value={formData.case_name}
                onChange={e => setFormData({...formData, case_name: e.target.value})}
                placeholder="e.g. Smith v Jones"
                className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Duration (Minutes)</label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input 
                  type="number"
                  required
                  min={1}
                  value={formData.duration_minutes}
                  onChange={e => setFormData({...formData, duration_minutes: parseInt(e.target.value)})}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Location Type</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFormData({...formData, location_type: 'REMOTE'})}
                  className={clsx(
                    "flex items-center justify-center gap-2 py-3 rounded-xl border transition-all",
                    formData.location_type === 'REMOTE' 
                      ? "bg-indigo-50 dark:bg-indigo-900/20 border-indigo-500 text-indigo-600 font-bold" 
                      : "bg-gray-50 dark:bg-gray-900 border-gray-100 dark:border-gray-800 text-gray-500"
                  )}
                >
                  <Globe className="w-4 h-4" /> Remote
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({...formData, location_type: 'PHYSICAL'})}
                  className={clsx(
                    "flex items-center justify-center gap-2 py-3 rounded-xl border transition-all",
                    formData.location_type === 'PHYSICAL' 
                      ? "bg-indigo-50 dark:bg-indigo-900/20 border-indigo-500 text-indigo-600 font-bold" 
                      : "bg-gray-50 dark:bg-gray-900 border-gray-100 dark:border-gray-800 text-gray-500"
                  )}
                >
                  <Building2 className="w-4 h-4" /> Physical
                </button>
              </div>
            </div>
          </div>

          {formData.location_type === 'PHYSICAL' && (
            <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
              <label className="text-sm font-bold text-gray-700 dark:text-gray-300">City</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input 
                  required
                  value={formData.city}
                  onChange={e => setFormData({...formData, city: e.target.value})}
                  placeholder="e.g. Jakarta"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                />
              </div>
            </div>
          )}

          <div className="pt-4">
            <button 
              type="submit" 
              disabled={loading}
              className="btn-primary w-full justify-center py-4 text-lg font-bold"
            >
              {loading ? "Registering..." : (
                <>
                  <Save className="w-5 h-5" /> Save Job
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
