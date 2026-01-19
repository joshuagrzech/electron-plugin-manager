import React from 'react'
import { ClipboardList } from 'lucide-react'

export function SessionPrepView(): React.ReactElement {
  return (
    <div className="h-full flex items-center justify-center p-8">
      <div className="max-w-2xl w-full bg-slate-900/50 backdrop-blur-xl rounded-xl border border-slate-800/50 p-12 text-center">
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center shadow-inner relative group">
            <div className="absolute inset-0 bg-emerald-400/20 blur-xl rounded-full opacity-50" />
            <ClipboardList className="w-10 h-10 text-emerald-400 relative z-10" />
          </div>
        </div>
        <h2 className="text-2xl font-black text-slate-100 tracking-tighter uppercase mb-3">
          Session <span className="text-emerald-400">Prep</span>
        </h2>
        <p className="text-slate-400 text-sm leading-relaxed mb-6">
          Track your production sessions, monitor plugin usage, and prepare for your creative
          workflow.
        </p>
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-950/50 border border-slate-800/50 text-xs font-bold text-slate-500 uppercase tracking-widest">
          Coming in Phase 3
        </div>
      </div>
    </div>
  )
}
