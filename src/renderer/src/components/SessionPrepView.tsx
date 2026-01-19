import React, { useEffect, useState, useMemo } from 'react'
import { useSessionStore } from '../store/useSessionStore'
import { SessionCreateForm } from './SessionCreateForm'
import { SessionCard } from './SessionCard'
import { SessionDetailModal } from './SessionDetailModal'
import { SessionControlsWidget } from './SessionControlsWidget'
import { ProjectManager } from './ProjectManager'
import { SessionAnalytics } from './SessionAnalytics'
import { ScrollArea } from './ui/scroll-area'
import { ClipboardList, Filter, X, FolderOpen, BarChart3 } from 'lucide-react'
import { SessionType } from '../../../shared/types'

const SESSION_TYPE_CONFIG: Record<SessionType, { label: string; color: string; bgColor: string }> =
  {
    recording: {
      label: 'Recording',
      color: 'text-red-400',
      bgColor: 'bg-red-500/10 border-red-500/30'
    },
    arrangement: {
      label: 'Arrangement',
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/10 border-blue-500/30'
    },
    'sound-design': {
      label: 'Sound Design',
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/10 border-purple-500/30'
    },
    mixing: {
      label: 'Mixing',
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-500/10 border-emerald-500/30'
    },
    mastering: {
      label: 'Mastering',
      color: 'text-amber-400',
      bgColor: 'bg-amber-500/10 border-amber-500/30'
    },
    creative: {
      label: 'Creative',
      color: 'text-rose-400',
      bgColor: 'bg-rose-500/10 border-rose-500/30'
    },
    practice: {
      label: 'Practice',
      color: 'text-slate-400',
      bgColor: 'bg-slate-500/10 border-slate-500/30'
    }
  }

export function SessionPrepView(): React.ReactElement {
  const { sessions, loadSessions, isLoading } = useSessionStore()
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null)
  const [filterType, setFilterType] = useState<SessionType | 'all'>('all')
  const [filterTags, setFilterTags] = useState<string[]>([])
  const [showFilters, setShowFilters] = useState(false)
  const [showProjectManager, setShowProjectManager] = useState(false)
  const [activeTab, setActiveTab] = useState<'sessions' | 'analytics'>('sessions')

  useEffect(() => {
    loadSessions()
  }, [loadSessions])

  // Get all unique tags from sessions
  const allTags = useMemo(() => {
    const tagSet = new Set<string>()
    sessions.forEach((session) => {
      if (session.tags) {
        session.tags.forEach((tag) => tagSet.add(tag))
      }
    })
    return Array.from(tagSet).sort()
  }, [sessions])

  // Filter sessions by type and tags
  const filteredSessions = useMemo(() => {
    let result = sessions

    // Filter by type
    if (filterType !== 'all') {
      result = result.filter((session) => session.session_type === filterType)
    }

    // Filter by tags (AND logic - session must have all selected tags)
    if (filterTags.length > 0) {
      result = result.filter((session) => {
        if (!session.tags) return false
        return filterTags.every((tag) => session.tags!.includes(tag))
      })
    }

    return result
  }, [sessions, filterType, filterTags])

  const toggleTagFilter = (tag: string) => {
    if (filterTags.includes(tag)) {
      setFilterTags(filterTags.filter((t) => t !== tag))
    } else {
      setFilterTags([...filterTags, tag])
    }
  }

  const clearFilters = () => {
    setFilterType('all')
    setFilterTags([])
  }

  const hasActiveFilters = filterType !== 'all' || filterTags.length > 0

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <header className="px-8 py-6 border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-20">
        {/* Tab Buttons */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setActiveTab('sessions')}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-colors ${
              activeTab === 'sessions'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            Sessions
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-colors ${
              activeTab === 'analytics'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            <BarChart3 className="w-3 h-3" />
            Analytics
          </button>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3">
              <ClipboardList className="w-6 h-6 text-emerald-400" />
              <h2 className="text-xl font-black text-slate-100 tracking-tighter uppercase">
                Session <span className="text-emerald-400">Prep</span>
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-2">
              Track your production sessions and plugin usage over time
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowProjectManager(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border bg-slate-800/50 border-slate-700 text-slate-400 hover:text-slate-200 transition-colors"
            >
              <FolderOpen className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-wider">Projects</span>
            </button>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors ${
                hasActiveFilters
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Filter className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-wider">
                Filter {hasActiveFilters && `(${filterType !== 'all' ? 1 : 0 + filterTags.length})`}
              </span>
            </button>
          </div>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="mt-4 p-4 bg-slate-950/50 rounded-lg border border-slate-800/50 space-y-4">
            {/* Type Filter */}
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Session Type
              </label>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setFilterType('all')}
                  className={`px-3 py-1.5 rounded text-xs font-bold transition-colors ${
                    filterType === 'all'
                      ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-400'
                      : 'bg-slate-800/50 border border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  All Types
                </button>
                {Object.entries(SESSION_TYPE_CONFIG).map(([type, config]) => (
                  <button
                    key={type}
                    onClick={() => setFilterType(type as SessionType)}
                    className={`px-3 py-1.5 rounded text-xs font-bold border transition-colors ${
                      filterType === type
                        ? `${config.color} ${config.bgColor}`
                        : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {config.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Tag Filter */}
            {allTags.length > 0 && (
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Tags
                </label>
                <div className="flex flex-wrap gap-2">
                  {allTags.map((tag) => (
                    <button
                      key={tag}
                      onClick={() => toggleTagFilter(tag)}
                      className={`px-3 py-1.5 rounded text-xs font-bold border transition-colors ${
                        filterTags.includes(tag)
                          ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                          : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      #{tag}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Clear Filters */}
            {hasActiveFilters && (
              <div className="pt-2 border-t border-slate-800">
                <button
                  onClick={clearFilters}
                  className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-300 transition-colors"
                >
                  <X className="w-3 h-3" />
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Content */}
      <ScrollArea className="flex-1 p-8">
        {activeTab === 'analytics' ? (
          <SessionAnalytics />
        ) : (
          <div className="max-w-4xl mx-auto space-y-8">
            {/* Session Controls Widget */}
            <SessionControlsWidget />

            {/* Create Session Form */}
            <div>
              <SessionCreateForm />
            </div>

            {/* Recent Sessions */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">
                  {hasActiveFilters ? 'Filtered Sessions' : 'Recent Sessions'}
                </h3>
                <span className="text-xs text-slate-600">
                  {filteredSessions.length} {filteredSessions.length === 1 ? 'session' : 'sessions'}
                  {hasActiveFilters && sessions.length !== filteredSessions.length && (
                    <span className="text-slate-700"> of {sessions.length}</span>
                  )}
                </span>
              </div>

              {isLoading ? (
                <div className="text-center py-12 text-slate-500">Loading sessions...</div>
              ) : filteredSessions.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredSessions.map((session) => (
                    <SessionCard
                      key={session.id}
                      session={session}
                      onViewDetails={setSelectedSessionId}
                    />
                  ))}
                </div>
              ) : hasActiveFilters ? (
                <div className="text-center py-12 bg-slate-900/30 rounded-xl border border-slate-800/50">
                  <Filter className="w-12 h-12 text-slate-700 mx-auto mb-3" />
                  <p className="text-slate-500 text-sm mb-2">No sessions match your filters</p>
                  <button
                    onClick={clearFilters}
                    className="text-xs text-emerald-400 hover:text-emerald-300 font-bold uppercase tracking-wider"
                  >
                    Clear filters
                  </button>
                </div>
              ) : (
                <div className="text-center py-12 bg-slate-900/30 rounded-xl border border-slate-800/50">
                  <ClipboardList className="w-12 h-12 text-slate-700 mx-auto mb-3" />
                  <p className="text-slate-500 text-sm">
                    No sessions yet. Create your first session above.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </ScrollArea>

      {/* Session Detail Modal */}
      <SessionDetailModal
        sessionId={selectedSessionId}
        onClose={() => setSelectedSessionId(null)}
      />

      {/* Project Manager Modal */}
      <ProjectManager isOpen={showProjectManager} onClose={() => setShowProjectManager(false)} />
    </div>
  )
}
