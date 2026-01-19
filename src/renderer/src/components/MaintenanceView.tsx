import React from 'react'
import { StatusCard } from './StatusCard'
import { Plug, Zap, AlertCircle, RefreshCw, Database } from 'lucide-react'
import { usePluginStore } from '../store/usePluginStore'
import { ScrollArea } from './ui/scroll-area'

export const MaintenanceView: React.FC = () => {
  const { plugins } = usePluginStore()

  // Placeholder metrics
  const stats = [
    {
      label: 'Total Plugins',
      metric: plugins.length,
      icon: Plug,
      color: 'cyan' as const,
      subLabel: 'Indexed in database'
    },
    {
      label: 'Updates Ready',
      metric: '3',
      icon: RefreshCw,
      color: 'amber' as const,
      subLabel: 'Available for installation'
    },
    {
      label: 'System Health',
      metric: '98%',
      icon: Zap,
      color: 'emerald' as const,
      subLabel: 'All paths responding'
    },
    {
      label: 'Issues Found',
      metric: '2',
      icon: AlertCircle,
      color: 'rose' as const,
      subLabel: 'Broken symlinks detected'
    }
  ]

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-slate-950/50">
      <header className="px-8 py-10 border-b border-slate-800/50 bg-slate-900/20 backdrop-blur-md">
        <div className="flex flex-col gap-1 mb-8">
          <h2 className="text-3xl font-black text-slate-100 tracking-tighter uppercase">
            Maintenance <span className="text-amber-400">Dashboard</span>
          </h2>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-[0.2em]">
            Technical Operations & System Health
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat) => (
            <StatusCard key={stat.label} {...stat} />
          ))}
        </div>
      </header>

      <main className="flex-1 p-8 grid grid-cols-1 lg:grid-cols-2 gap-8 overflow-hidden">
        {/* Updates Section */}
        <section className="flex flex-col min-h-0 bg-slate-900/30 rounded-2xl border border-slate-800/50 overflow-hidden">
          <div className="p-5 border-b border-slate-800/50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
                Pending Updates
              </h3>
            </div>
            <span className="px-2 py-0.5 rounded bg-amber-400/10 text-amber-400 text-[10px] font-black uppercase">
              3 New
            </span>
          </div>
          <ScrollArea className="flex-1 p-5">
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-4 rounded-xl bg-slate-900/50 border border-slate-800/50 hover:border-slate-700 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-center font-bold text-slate-600">
                      V{i}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-200">Serum Update {i}.0</p>
                      <p className="text-[10px] text-slate-500 font-medium uppercase tracking-tighter">
                        Version 1.4.2 → 1.5.0
                      </p>
                    </div>
                  </div>
                  <button className="px-4 py-1.5 rounded-lg bg-amber-400 text-slate-950 text-xs font-bold hover:bg-amber-300 transition-colors">
                    Update
                  </button>
                </div>
              ))}
            </div>
          </ScrollArea>
        </section>

        {/* Database Health Section */}
        <section className="flex flex-col min-h-0 bg-slate-900/30 rounded-2xl border border-slate-800/50 overflow-hidden">
          <div className="p-5 border-b border-slate-800/50 flex items-center gap-2">
            <Database className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
              Database Health
            </h3>
          </div>
          <ScrollArea className="flex-1 p-5">
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-950/50 border border-slate-800/50">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                    Integrity Check
                  </p>
                  <span className="text-[10px] font-black text-emerald-400 uppercase">Stable</span>
                </div>
                <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                  <div className="h-full w-[98%] bg-emerald-400" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-slate-950/50 border border-slate-800/50">
                  <p className="text-[10px] font-bold text-slate-500 uppercase mb-1">Last Backup</p>
                  <p className="text-xs font-bold text-slate-200">2h ago</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-950/50 border border-slate-800/50">
                  <p className="text-[10px] font-bold text-slate-500 uppercase mb-1">DB Size</p>
                  <p className="text-xs font-bold text-slate-200">12.4 MB</p>
                </div>
              </div>
            </div>
          </ScrollArea>
        </section>
      </main>
    </div>
  )
}
