import React from 'react'
import { LucideIcon } from 'lucide-react'
import { cn } from '../lib/utils'

interface StatusCardProps {
  icon: LucideIcon
  metric: string | number
  label: string
  subLabel?: string
  trend?: 'up' | 'down' | 'neutral'
  color?: 'cyan' | 'amber' | 'emerald' | 'rose' | 'slate'
}

export const StatusCard: React.FC<StatusCardProps> = ({
  icon: Icon,
  metric,
  label,
  subLabel,
  color = 'slate'
}) => {
  const colorMap = {
    cyan: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20',
    amber: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
    emerald: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
    rose: 'text-rose-400 bg-rose-400/10 border-rose-400/20',
    slate: 'text-slate-400 bg-slate-400/10 border-slate-400/20'
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg hover:border-slate-700 transition-all group">
      <div className="flex items-start justify-between">
        <div className={cn('p-2 rounded-lg border', colorMap[color])}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div className="mt-4">
        <h4 className="text-2xl font-black text-slate-100 tracking-tight group-hover:text-white transition-colors">
          {metric}
        </h4>
        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">{label}</p>
        {subLabel && <p className="text-[10px] text-slate-600 mt-2 font-medium">{subLabel}</p>}
      </div>
    </div>
  )
}
