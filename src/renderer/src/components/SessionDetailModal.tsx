import React, { useEffect } from 'react'
import { useSessionStore } from '../store/useSessionStore'
import { X, Calendar, Folder, Plug, Tag } from 'lucide-react'
import { ScrollArea } from './ui/scroll-area'
import { SessionType } from '../../../shared/types'

interface SessionDetailModalProps {
  sessionId: string | null
  onClose: () => void
}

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

export function SessionDetailModal({
  sessionId,
  onClose
}: SessionDetailModalProps): React.ReactElement | null {
  const { currentSession, loadSessionDetail, clearCurrentSession, isLoading } = useSessionStore()

  useEffect(() => {
    if (sessionId) {
      loadSessionDetail(sessionId)
    }
    return () => clearCurrentSession()
  }, [sessionId, loadSessionDetail, clearCurrentSession])

  if (!sessionId) return null

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const formatDuration = (seconds: number | null): string => {
    if (!seconds) return 'Not completed'
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    if (hours > 0) {
      return `${hours}h ${minutes}m`
    }
    return `${minutes}m`
  }

  const typeConfig = currentSession?.session_type
    ? SESSION_TYPE_CONFIG[currentSession.session_type]
    : null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-slate-800">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-xl font-black text-slate-100 tracking-tighter uppercase">
                {currentSession?.name || 'Loading...'}
              </h2>
              {typeConfig && (
                <span
                  className={`inline-flex items-center px-3 py-1 rounded text-xs font-bold border ${typeConfig.color} ${typeConfig.bgColor}`}
                >
                  {typeConfig.label}
                </span>
              )}
            </div>
            {currentSession && (
              <div className="space-y-1">
                {currentSession.project_name && (
                  <div className="flex items-center gap-2">
                    <Folder className="w-3 h-3 text-slate-500" />
                    <span className="text-xs text-slate-400">{currentSession.project_name}</span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Calendar className="w-3 h-3 text-slate-500" />
                  <span className="text-xs text-slate-400">{formatDate(currentSession.date)}</span>
                  {currentSession.duration_seconds && (
                    <>
                      <span className="text-slate-600">•</span>
                      <span className="text-xs text-slate-400">
                        {formatDuration(currentSession.duration_seconds)}
                      </span>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-500 hover:text-slate-300 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Description */}
        {currentSession?.description && (
          <div className="px-6 py-4 bg-slate-950/50 border-b border-slate-800">
            <p className="text-sm text-slate-400">{currentSession.description}</p>
          </div>
        )}

        {/* Tags */}
        {currentSession?.tags && currentSession.tags.length > 0 && (
          <div className="px-6 py-3 border-b border-slate-800">
            <div className="flex items-center gap-2 flex-wrap">
              <Tag className="w-3 h-3 text-slate-500" />
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Tags:
              </span>
              {currentSession.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs text-emerald-400 bg-emerald-400/10 border border-emerald-400/30 px-2 py-0.5 rounded"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Plugins List */}
        <div className="flex-1 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Plug className="w-4 h-4 text-emerald-400" />
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">
                Plugins Used
                {currentSession && ` (${currentSession.plugins.length})`}
              </h3>
            </div>
          </div>

          <ScrollArea className="flex-1 p-6">
            {isLoading ? (
              <div className="text-center py-8 text-slate-500">Loading session details...</div>
            ) : currentSession && currentSession.plugins.length > 0 ? (
              <div className="space-y-2">
                {currentSession.plugins.map((plugin) => (
                  <div
                    key={plugin.id}
                    className="flex items-center gap-3 p-3 bg-slate-950/50 rounded-lg border border-slate-800/50"
                  >
                    <Plug className="w-4 h-4 text-slate-500 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-slate-200 truncate">{plugin.name}</p>
                      {plugin.manufacturer && (
                        <p className="text-xs text-slate-500">{plugin.manufacturer}</p>
                      )}
                    </div>
                    <span className="text-xs font-mono text-slate-600 uppercase">
                      {plugin.format}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-slate-500 text-sm">No plugins added to this session yet.</p>
              </div>
            )}
          </ScrollArea>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800">
          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold uppercase tracking-widest rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
