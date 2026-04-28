'use client';

import { useEffect, useState } from 'react';
import { 
  Users, 
  MapPin, 
  DollarSign,
  TrendingUp,
  Search,
  Plus
} from 'lucide-react';
import { api, Reporter } from '@/lib/api';
import { clsx } from 'clsx';

export default function ReportersPage() {
  const [reporters, setReporters] = useState<Reporter[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const data = await api.getReporters();
        setReporters(data);
      } catch (error) {
        console.error('Failed to fetch reporters', error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-800">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Reporters Management</h1>
          <p className="text-gray-500 text-sm mt-1">Manage and track court reporters availability and rates.</p>
        </div>
        <button className="btn-primary">
          <Plus className="w-4 h-4" /> Add Reporter
        </button>
      </div>

      {loading ? (
        <div className="p-12 text-center text-gray-500">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p>Loading reporters...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reporters.map((reporter) => (
            <div key={reporter.id} className="glass-card p-6 flex flex-col gap-4 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4">
                 <span className={clsx(
                   "badge",
                   reporter.is_available ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                 )}>
                   {reporter.is_available ? 'Available' : 'Unavailable'}
                 </span>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white capitalize">{reporter.name}</h3>
                  <div className="flex items-center gap-1 text-xs text-gray-500 mt-1 uppercase tracking-wider">
                    <MapPin className="w-3 h-3" /> {reporter.city}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-2">
                <div className="bg-gray-50 dark:bg-gray-900/50 p-3 rounded-xl border border-gray-100 dark:border-gray-800">
                  <p className="text-[10px] uppercase font-bold text-gray-400 mb-1">Rate / Min</p>
                  <p className="text-sm font-bold text-indigo-600">IDR {reporter.rate_per_minute.toLocaleString()}</p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-900/50 p-3 rounded-xl border border-gray-100 dark:border-gray-800">
                  <p className="text-[10px] uppercase font-bold text-gray-400 mb-1">Performance</p>
                  <div className="flex items-center gap-1 text-green-600 text-sm font-bold">
                    <TrendingUp className="w-3 h-3" /> 98%
                  </div>
                </div>
              </div>

              <button className="btn-secondary w-full py-2 text-sm mt-2 opacity-0 group-hover:opacity-100 transition-all">
                Edit Profile
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
