import React, { useState, useEffect } from 'react'
import { Calendar, Clock, TrendingUp, BarChart3 } from 'lucide-react'
import { StatsCard } from './StatsCard'
import { TimeBreakdownChart, TimeBreakdownItem } from './TimeBreakdownChart'
import type {
  AnalyticsSummary,
  SessionTypeBreakdown,
  ProjectBreakdown,
  DurationStats
} from '../../../shared/types'

const SESSION_TYPE_COLORS: Record<string, string> = {
  recording: '#ef4444',
  mixing: '#10b981',
  mastering: '#f59e0b',
  arrangement: '#3b82f6',
  'sound-design': '#8b5cf6',
  creative: '#ec4899',
  practice: '#64748b'
}

const SESSION_TYPE_LABELS: Record<string, string> = {
  recording: 'Recording',
  mixing: 'Mixing',
  mastering: 'Mastering',
  arrangement: 'Arrangement',
  'sound-design': 'Sound Design',
  creative: 'Creative',
  practice: 'Practice'
}

export function SessionAnalytics(): React.ReactElement {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null)
  const [timeByType, setTimeByType] = useState<SessionTypeBreakdown[]>([])
  const [timeByProject, setTimeByProject] = useState<ProjectBreakdown[]>([])
  const [durationStats, setDurationStats] = useState<DurationStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadAnalytics()
  }, [])

  const loadAnalytics = async (): Promise<void> => {
    try {
      setIsLoading(true)
      const [summaryData, typeData, projectData, statsData] = await Promise.all([
        window.api.analytics.getSummary(),
        window.api.analytics.getTimeByType(),
        window.api.analytics.getTimeByProject(),
        window.api.analytics.getDurationStats()
      ])

      setSummary(summaryData)
      setTimeByType(typeData)
      setTimeByProject(projectData)
      setDurationStats(statsData)
    } catch (error) {
      console.error('Failed to load analytics:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)

    if (hours === 0) {
      return `${minutes}m`
    }
    return `${hours}h ${minutes}m`
  }

  // Calculate percentages for charts
  const timeByTypeItems: TimeBreakdownItem[] = timeByType.map((item) => {
    const total = timeByType.reduce((sum, t) => sum + t.totalDuration, 0)
    const percentage = total > 0 ? (item.totalDuration / total) * 100 : 0

    return {
      label: SESSION_TYPE_LABELS[item.sessionType] || item.sessionType,
      value: item.totalDuration,
      percentage,
      color: SESSION_TYPE_COLORS[item.sessionType] || '#64748b'
    }
  })

  const timeByProjectItems: TimeBreakdownItem[] = timeByProject.map((item) => {
    const total = timeByProject.reduce((sum, p) => sum + p.totalDuration, 0)
    const percentage = total > 0 ? (item.totalDuration / total) * 100 : 0

    return {
      label: item.projectName,
      value: item.totalDuration,
      percentage,
      color: item.projectColor
    }
  })

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="text-center py-12 text-gray-500">Loading analytics...</div>
      </div>
    )
  }

  if (!summary || summary.allTime.sessionCount === 0) {
    return (
      <div className="p-8">
        <div className="text-center py-12 bg-gray-900/30 rounded-xl border border-gray-800/50">
          <BarChart3 className="w-12 h-12 text-gray-700 mx-auto mb-3" />
          <p className="text-gray-500 text-sm mb-2">No analytics data yet</p>
          <p className="text-xs text-gray-600">
            Start tracking sessions to see insights about your workflow
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <BarChart3 className="w-6 h-6 text-emerald-400" />
          <h2 className="text-xl font-black text-slate-100 tracking-tighter uppercase">
            Session <span className="text-emerald-400">Analytics</span>
          </h2>
        </div>
        <p className="text-xs text-slate-500">
          Insights from your production sessions and workflow patterns
        </p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatsCard
          title="This Week"
          sessions={summary.thisWeek.sessionCount}
          totalDuration={summary.thisWeek.totalDuration}
          icon={Calendar}
          color="emerald"
        />
        <StatsCard
          title="This Month"
          sessions={summary.thisMonth.sessionCount}
          totalDuration={summary.thisMonth.totalDuration}
          icon={Clock}
          color="blue"
        />
        <StatsCard
          title="All Time"
          sessions={summary.allTime.sessionCount}
          totalDuration={summary.allTime.totalDuration}
          icon={TrendingUp}
          color="purple"
        />
      </div>

      {/* Time Breakdown Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TimeBreakdownChart title="Time by Session Type" items={timeByTypeItems} />
        <TimeBreakdownChart title="Time by Project" items={timeByProjectItems} />
      </div>

      {/* Duration Stats */}
      {durationStats && durationStats.totalSessions > 0 && (
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-6">
          <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">
            Session Duration Trends
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Average</p>
              <p className="text-2xl font-bold text-emerald-400">
                {formatDuration(durationStats.averageDuration)}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Shortest</p>
              <p className="text-2xl font-bold text-blue-400">
                {formatDuration(durationStats.minDuration)}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Longest</p>
              <p className="text-2xl font-bold text-amber-400">
                {formatDuration(durationStats.maxDuration)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Refresh Button */}
      <div className="flex justify-center">
        <button
          onClick={loadAnalytics}
          className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded text-sm font-medium transition-colors"
        >
          Refresh Analytics
        </button>
      </div>
    </div>
  )
}
