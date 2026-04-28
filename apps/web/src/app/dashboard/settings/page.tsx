'use client';

import { 
  Settings, 
  Bell, 
  Lock, 
  Database, 
  Cpu, 
  ChevronRight,
  Monitor
} from 'lucide-react';

export default function SettingsPage() {
  const sections = [
    { icon: Monitor, title: 'Appearance', description: 'Customize how VoiceScript looks on your device.', color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
    { icon: Bell, title: 'Notifications', description: 'Manage your alerts and system notifications.', color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-900/20' },
    { icon: Lock, title: 'Security', description: 'Update your password and account security settings.', color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/20' },
    { icon: Database, title: 'Data Management', description: 'Export your records or manage database backups.', color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
    { icon: Cpu, title: 'AI Configuration', description: 'Tune AI models for transcription and summarization.', color: 'text-indigo-500', bg: 'bg-indigo-50 dark:bg-indigo-900/20' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl border border-gray-100 dark:border-gray-800 flex items-center gap-6">
        <div className="w-16 h-16 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-200 dark:shadow-none">
          <Settings className="w-8 h-8" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">System Settings</h1>
          <p className="text-gray-500">Global configurations for your VoiceScript instance.</p>
        </div>
      </div>

      <div className="space-y-4">
        {sections.map((section, idx) => (
          <div key={idx} className="glass-card p-4 flex items-center justify-between hover:translate-x-2 transition-transform cursor-pointer group">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl ${section.bg} flex items-center justify-center ${section.color}`}>
                <section.icon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white">{section.title}</h3>
                <p className="text-xs text-gray-500">{section.description}</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-indigo-600 transition-colors" />
          </div>
        ))}
      </div>

      <div className="p-6 bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl border border-indigo-100 dark:border-indigo-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse"></div>
          <span className="text-sm font-medium text-indigo-900 dark:text-indigo-300">System Version 1.0.0-stable</span>
        </div>
        <button className="text-indigo-600 font-bold text-sm hover:underline">Check for updates</button>
      </div>
    </div>
  );
}
