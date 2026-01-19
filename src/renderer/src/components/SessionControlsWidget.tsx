import React, { useState } from 'react'
import { useActiveSessionStore } from '../store/useActiveSessionStore'
import { Play, X } from 'lucide-react'
import type { SessionType } from '../../../shared/types'

const SESSION_TYPES: { value: SessionType; label: string }[] = [
  { value: 'recording', label: 'Recording' },
  { value: 'arrangement', label: 'Arrangement' },
  { value: 'sound-design', label: 'Sound Design' },
  { value: 'mixing', label: 'Mixing' },
  { value: 'mastering', label: 'Mastering' },
  { value: 'creative', label: 'Creative' },
  { value: 'practice', label: 'Practice' }
]

export function SessionControlsWidget(): React.ReactElement {
  const { activeSession, startSession } = useActiveSessionStore()
  const [showQuickForm, setShowQuickForm] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Form state
  const [name, setName] = useState('')
  const [sessionType, setSessionType] = useState<SessionType>('practice')
  const [projectId, setProjectId] = useState<string>('')

  const handleStartClick = (): void => {
    setShowQuickForm(true)
  }

  const handleCancel = (): void => {
    setShowQuickForm(false)
    setName('')
    setSessionType('practice')
    setProjectId('')
  }

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault()

    if (!name.trim()) {
      return
    }

    setIsSubmitting(true)

    try {
      // Create session via IPC
      const newSession = await window.api.sessions.startSession(
        name.trim(),
        sessionType,
        projectId || undefined,
        ''
      )

      // Fetch full session with plugins
      const fullSession = await window.api.sessions.getById(newSession.id)

      // Update store with new active session
      if (fullSession) {
        startSession(fullSession)
      }

      // Reset form
      handleCancel()
    } catch (error) {
      console.error('Failed to start session:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  // If active session, show compact status
  if (activeSession) {
    return (
      <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <div>
              <p className="text-sm text-gray-400">Active Session</p>
              <p className="text-white font-medium">{activeSession.name}</p>
            </div>
          </div>
          <button
            onClick={() => {
              // This will be handled by the banner's stop button
              // Could add duplicate functionality here if needed
            }}
            className="text-sm text-gray-400 hover:text-white transition-colors"
          >
            View in Banner ↑
          </button>
        </div>
      </div>
    )
  }

  // No active session - show start controls
  if (!showQuickForm) {
    return (
      <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-400 mb-1">No active session</p>
            <p className="text-xs text-gray-500">
              Start tracking your workflow to automatically capture plugins
            </p>
          </div>
          <button
            onClick={handleStartClick}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-medium transition-colors"
          >
            <Play className="w-4 h-4" />
            Start Session
          </button>
        </div>
      </div>
    )
  }

  // Show quick form
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 mb-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-white font-semibold">Start New Session</h3>
          <button
            type="button"
            onClick={handleCancel}
            className="text-gray-400 hover:text-white transition-colors"
            disabled={isSubmitting}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Session Name */}
        <div>
          <label htmlFor="session-name" className="block text-sm font-medium text-gray-300 mb-1">
            Session Name <span className="text-red-500">*</span>
          </label>
          <input
            id="session-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Mixing Track 3"
            className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition-colors"
            required
            autoFocus
            disabled={isSubmitting}
          />
        </div>

        {/* Session Type */}
        <div>
          <label htmlFor="session-type" className="block text-sm font-medium text-gray-300 mb-1">
            Session Type
          </label>
          <select
            id="session-type"
            value={sessionType}
            onChange={(e) => setSessionType(e.target.value as SessionType)}
            className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded text-white focus:outline-none focus:border-emerald-500 transition-colors"
            disabled={isSubmitting}
          >
            {SESSION_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        {/* Project (Optional - placeholder for Wave 4) */}
        <div>
          <label htmlFor="session-project" className="block text-sm font-medium text-gray-300 mb-1">
            Project <span className="text-xs text-gray-500">(optional)</span>
          </label>
          <input
            id="session-project"
            type="text"
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            placeholder="Coming in Wave 4"
            className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded text-gray-500 placeholder-gray-600 cursor-not-allowed"
            disabled
          />
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={handleCancel}
            disabled={isSubmitting}
            className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting || !name.trim()}
            className="flex-1 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Starting...' : 'Start Session'}
          </button>
        </div>
      </form>
    </div>
  )
}
