import React from 'react'
import { LucideIcon } from 'lucide-react'

interface StatsCardProps {
  title: string
  sessions: number
  totalDuration: number // seconds
  icon?: LucideIcon
  color?: string
}

export function StatsCard({
  title,
  sessions,
  totalDuration,
  icon: Icon,
  color = 'emerald'
}: StatsCardProps): React.ReactElement {
  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)

    if (hours === 0) {
      return `${minutes}m`
    }
    return `${hours}h ${minutes}m`
  }

  const colorClasses = {
    emerald: 'border-emerald-500/30 bg-emerald-500/5',
    blue: 'border-blue-500/30 bg-blue-500/5',
    purple: 'border-purple-500/30 bg-purple-500/5',
    amber: 'border-amber-500/30 bg-amber-500/5'
  }

  const textColorClasses = {
    emerald: 'text-emerald-400',
    blue: 'text-blue-400',
    purple: 'text-purple-400',
    amber: 'text-amber-400'
  }

  const borderColor = colorClasses[color as keyof typeof colorClasses] || colorClasses.emerald
  const textColor = textColorClasses[color as keyof typeof textColorClasses] || textColorClasses.emerald

  return (
    <div className={`bg-gray-800 border rounded-lg p-6 hover:bg-gray-750 transition-colors ${borderColor}`}>
      <div className="flex items-center gap-2 mb-3">
        {Icon && <Icon className="w-4 h-4 text-gray-400" />}
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">{title}</h3>
      </div>
      <div className="space-y-1">
        <p className="text-3xl font-bold text-white">{sessions}</p>
        <p className="text-sm text-gray-400">{sessions === 1 ? 'session' : 'sessions'}</p>
        {totalDuration > 0 && (
          <p className={`text-xl font-semibold ${textColor}`}>{formatDuration(totalDuration)}</p>
        )}
      </div>
    </div>
  )
}
