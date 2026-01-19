import React from 'react'
import { MoreVertical, Calendar, Clock } from 'lucide-react'
import type { ProjectWithStats } from '../../../shared/types'

interface ProjectCardProps {
  project: ProjectWithStats
  onClick?: () => void
  onEdit?: () => void
  onArchive?: () => void
  onDelete?: () => void
}

export function ProjectCard({
  project,
  onClick,
  onEdit,
  onArchive,
  onDelete
}: ProjectCardProps): React.ReactElement {
  const [showMenu, setShowMenu] = React.useState(false)

  const handleMenuClick = (e: React.MouseEvent): void => {
    e.stopPropagation()
    setShowMenu(!showMenu)
  }

  const handleEdit = (e: React.MouseEvent): void => {
    e.stopPropagation()
    setShowMenu(false)
    onEdit?.()
  }

  const handleArchive = (e: React.MouseEvent): void => {
    e.stopPropagation()
    setShowMenu(false)
    onArchive?.()
  }

  const handleDelete = (e: React.MouseEvent): void => {
    e.stopPropagation()
    setShowMenu(false)
    onDelete?.()
  }

  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)

    if (hours === 0) {
      return `${minutes}m`
    }
    return `${hours}h ${minutes}m`
  }

  const formatLastSession = (date: string | null): string => {
    if (!date) return 'No sessions yet'

    const sessionDate = new Date(date)
    const now = new Date()
    const diffMs = now.getTime() - sessionDate.getTime()
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

    if (diffDays === 0) return 'Today'
    if (diffDays === 1) return 'Yesterday'
    if (diffDays < 7) return `${diffDays} days ago`
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`
    return `${Math.floor(diffDays / 30)} months ago`
  }

  return (
    <div
      onClick={onClick}
      className="bg-gray-800 border border-gray-700 rounded-lg p-4 hover:bg-gray-750 hover:border-gray-600 transition-all cursor-pointer group"
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-3 flex-1">
          <div
            className="w-3 h-3 rounded-full flex-shrink-0"
            style={{ backgroundColor: project.color }}
          />
          <h3 className="font-bold text-white text-lg group-hover:text-emerald-400 transition-colors">
            {project.name}
          </h3>
        </div>

        {/* Actions Menu */}
        <div className="relative">
          <button
            onClick={handleMenuClick}
            className="p-1 text-gray-400 hover:text-white hover:bg-gray-700 rounded transition-colors"
          >
            <MoreVertical className="w-4 h-4" />
          </button>

          {showMenu && (
            <>
              {/* Backdrop */}
              <div className="fixed inset-0 z-10" onClick={(e) => {
                e.stopPropagation()
                setShowMenu(false)
              }} />

              {/* Menu */}
              <div className="absolute right-0 top-full mt-1 bg-gray-800 border border-gray-700 rounded-lg shadow-xl z-20 min-w-[150px] overflow-hidden">
                {onEdit && (
                  <button
                    onClick={handleEdit}
                    className="w-full px-4 py-2 text-left text-sm text-white hover:bg-gray-700 transition-colors"
                  >
                    Edit Project
                  </button>
                )}
                {onArchive && (
                  <button
                    onClick={handleArchive}
                    className="w-full px-4 py-2 text-left text-sm text-white hover:bg-gray-700 transition-colors"
                  >
                    {project.is_archived ? 'Unarchive' : 'Archive Project'}
                  </button>
                )}
                {onDelete && project.session_count === 0 && (
                  <button
                    onClick={handleDelete}
                    className="w-full px-4 py-2 text-left text-sm text-red-400 hover:bg-gray-700 transition-colors"
                  >
                    Delete Project
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Description */}
      {project.description && (
        <p className="text-sm text-gray-400 mb-3 line-clamp-2">{project.description}</p>
      )}

      {/* Stats */}
      <div className="flex items-center gap-4 text-xs text-gray-500">
        <div className="flex items-center gap-1">
          <span className="font-medium text-white">{project.session_count}</span>
          <span>{project.session_count === 1 ? 'session' : 'sessions'}</span>
        </div>

        {project.total_duration_seconds > 0 && (
          <>
            <span>•</span>
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span>{formatDuration(project.total_duration_seconds)}</span>
            </div>
          </>
        )}

        {project.last_session_date && (
          <>
            <span>•</span>
            <div className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              <span>{formatLastSession(project.last_session_date)}</span>
            </div>
          </>
        )}
      </div>

      {/* Archived Badge */}
      {project.is_archived && (
        <div className="mt-3 inline-flex items-center px-2 py-1 bg-gray-900 border border-gray-700 rounded text-xs text-gray-400">
          Archived
        </div>
      )}
    </div>
  )
}
