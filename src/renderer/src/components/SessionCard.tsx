import React, { useState, useEffect } from 'react'
import { Session, SessionType } from '../../../shared/types'
import { Calendar, Folder, Trash2, Tag } from 'lucide-react'
import { useSessionStore } from '../store/useSessionStore'
import { useToast } from './ui/use-toast'

interface SessionCardProps {
  session: Session
  onViewDetails: (sessionId: string) => void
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

export function SessionCard({ session, onViewDetails }: SessionCardProps): React.ReactElement {
  const { deleteSession } = useSessionStore()
  const { toast } = useToast()
  const [projectColor, setProjectColor] = useState<string | null>(null)

  useEffect(() => {
    const loadProjectColor = async () => {
      if (session.project_id) {
        try {
          const project = await window.api.projects.getById(session.project_id)
          if (project) {
            setProjectColor(project.color)
          }
        } catch (error) {
          console.error('Failed to load project color:', error)
        }
      }
    }
    loadProjectColor()
  }, [session.project_id])

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const formatDuration = (seconds: number | null): string => {
    if (!seconds) return ''
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    if (hours > 0) {
      return `${hours}h ${minutes}m`
    }
    return `${minutes}m`
  }

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation()

    if (!confirm(`Delete session "${session.name}"? This cannot be undone.`)) {
      return
    }

    try {
      await deleteSession(session.id)
      toast({
        title: 'Session deleted',
        description: `"${session.name}" has been removed.`
      })
    } catch (error) {
      toast({
        title: 'Error deleting session',
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: 'destructive'
      })
    }
  }

  const typeConfig = session.session_type ? SESSION_TYPE_CONFIG[session.session_type] : null

  return (
    <div
      onClick={() => onViewDetails(session.id)}
      className="group bg-slate-900/50 backdrop-blur-xl rounded-xl border border-slate-800/50 p-5 hover:border-emerald-400/50 transition-all cursor-pointer"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-bold text-slate-100 group-hover:text-emerald-400 transition-colors truncate">
            {session.name}
          </h3>
          {typeConfig && (
            <div className="mt-1">
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-bold border ${typeConfig.color} ${typeConfig.bgColor}`}
              >
                {typeConfig.label}
              </span>
            </div>
          )}
        </div>
        <button
          onClick={handleDelete}
          className="p-1 text-slate-600 hover:text-rose-400 transition-colors flex-shrink-0"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {session.project_name && (
        <div className="flex items-center gap-2 mb-2">
          {projectColor ? (
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: projectColor }} />
          ) : (
            <Folder className="w-3 h-3 text-slate-500" />
          )}
          <span className="text-xs text-slate-400">{session.project_name}</span>
        </div>
      )}

      <div className="flex items-center gap-2 mb-3">
        <Calendar className="w-3 h-3 text-slate-500" />
        <span className="text-xs text-slate-400">{formatDate(session.date)}</span>
        {session.duration_seconds && (
          <>
            <span className="text-slate-600">•</span>
            <span className="text-xs text-slate-400">
              {formatDuration(session.duration_seconds)}
            </span>
          </>
        )}
      </div>

      {session.description && (
        <p className="text-xs text-slate-500 line-clamp-2 mb-3">{session.description}</p>
      )}

      {session.tags && session.tags.length > 0 && (
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <Tag className="w-3 h-3 text-slate-600 flex-shrink-0" />
          {session.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="text-xs text-slate-500 bg-slate-800/50 px-2 py-0.5 rounded">
              #{tag}
            </span>
          ))}
          {session.tags.length > 3 && (
            <span className="text-xs text-slate-600">+{session.tags.length - 3} more</span>
          )}
        </div>
      )}

      <div className="pt-3 border-t border-slate-800">
        <button
          onClick={(e) => {
            e.stopPropagation()
            onViewDetails(session.id)
          }}
          className="text-xs font-bold text-emerald-400 hover:text-emerald-300 uppercase tracking-widest"
        >
          View Details →
        </button>
      </div>
    </div>
  )
}
