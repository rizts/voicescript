'use client';

import { useEffect, useState } from 'react';
import { 
  UserCheck, 
  Banknote,
  Search,
  Plus,
  ShieldCheck
} from 'lucide-react';
import { api, Editor } from '@/lib/api';

export default function EditorsPage() {
  const [editors, setEditors] = useState<Editor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const data = await api.getEditors();
        setEditors(data);
      } catch (error) {
        console.error('Failed to fetch editors', error);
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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Transcript Editors</h1>
          <p className="text-gray-500 text-sm mt-1">Manage specialist editors for transcription review and quality control.</p>
        </div>
        <button className="btn-primary">
          <Plus className="w-4 h-4" /> Add Editor
        </button>
      </div>

      {loading ? (
        <div className="p-12 text-center text-gray-500">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p>Loading editors...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {editors.map((editor) => (
            <div key={editor.id} className="glass-card p-6 flex flex-col gap-4 relative group">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-purple-50 dark:bg-purple-900/30 flex items-center justify-center text-purple-600">
                  <UserCheck className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white">{editor.name}</h3>
                  <div className="flex items-center gap-1 text-[10px] text-purple-600 font-bold uppercase tracking-widest mt-0.5">
                    <ShieldCheck className="w-3 h-3" /> Senior Editor
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-xl border border-gray-100 dark:border-gray-800 flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase font-bold text-gray-400 mb-1">Fee per Job</p>
                  <p className="text-lg font-bold text-gray-900 dark:text-white">IDR {editor.fee_per_job.toLocaleString()}</p>
                </div>
                <Banknote className="w-8 h-8 text-gray-300 dark:text-gray-700" />
              </div>

              <button className="btn-secondary w-full py-2 text-sm mt-2 opacity-0 group-hover:opacity-100 transition-all">
                Edit Details
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
