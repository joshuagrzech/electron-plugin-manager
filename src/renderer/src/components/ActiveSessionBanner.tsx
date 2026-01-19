import React, { useState } from 'react'
import { useActiveSessionStore, formatElapsedTime } from '../store/useActiveSessionStore'
import { X } from 'lucide-react'
import type { SessionType } from '../../../shared/types'

const SESSION_TYPE_COLORS = {
  recording: 'bg-red-900/50 border-red-500',
  mixing: 'bg-emerald-900/50 border-emerald-500',
  mastering: 'bg-amber-900/50 border-amber-500',
  arrangement: 'bg-blue-900/50 border-blue-500',
  'sound-design': 'bg-purple-900/50 border-purple-500',
  creative: 'bg-rose-900/50 border-rose-500',
  practice: 'bg-slate-900/50 border-slate-500'
}

const SESSION_TYPE_LABELS = {
  recording: 'Recording',
  mixing: 'Mixing',
  mastering: 'Mastering',
  arrangement: 'Arrangement',
  'sound-design': 'Sound Design',
  creative: 'Creative',
  practice: 'Practice'
}

export function ActiveSessionBanner(): React.ReactElement | null {
  const { activeSession, elapsedSeconds, stopSession } = useActiveSessionStore()
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)
  const [isStopping, setIsStopping] = useState(false)

  if (!activeSession) {
    return null
  }

  const sessionType = (activeSession.session_type || 'practice') as SessionType
  const typeColor = SESSION_TYPE_COLORS[sessionType] || SESSION_TYPE_COLORS.practice
  const typeLabel = SESSION_TYPE_LABELS[sessionType] || 'Practice'
  const formattedTime = formatElapsedTime(elapsedSeconds)
  const pluginCount = activeSession.plugins?.length || 0

  const handleStopClick = (): void => {
    setShowConfirmDialog(true)
  }

  const handleConfirmStop = async (): Promise<void> => {
    setIsStopping(true)
    try {
      await stopSession()
      setShowConfirmDialog(false)
    } catch (error) {
      console.error('Failed to stop session:', error)
    } finally {
      setIsStopping(false)
    }
  }

  const handleCancelStop = (): void => {
    setShowConfirmDialog(false)
  }

  return (
    <>
      <div className={`fixed top-0 left-0 right-0 z-50 border-l-4 ${typeColor} backdrop-blur-sm`}>
        <div className="max-w-screen-2xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* Pulsing red dot */}
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse shadow-lg shadow-red-500/50" />

            {/* Session info */}
            <div className="flex items-center gap-2 text-sm">
              <span className="font-semibold text-white">{typeLabel}:</span>
              <span className="text-white">{activeSession.name}</span>
              <span className="text-gray-400">•</span>
              <span className="font-mono text-gray-300">{formattedTime}</span>
              <span className="text-gray-400">•</span>
              <span className="text-gray-300">
                {pluginCount} {pluginCount === 1 ? 'plugin' : 'plugins'}
              </span>
            </div>
          </div>

          {/* Stop button */}
          <button
            onClick={handleStopClick}
            className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded text-sm font-medium transition-colors"
          >
            Stop Session
          </button>
        </div>
      </div>

      {/* Confirmation Dialog */}
      {showConfirmDialog && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-gray-800 border border-gray-700 rounded-lg shadow-2xl max-w-md w-full mx-4">
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">Stop Session?</h3>
                <button
                  onClick={handleCancelStop}
                  className="text-gray-400 hover:text-white transition-colors"
                  disabled={isStopping}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 mb-6">
                <p className="text-gray-300">
                  This will save the session and stop tracking your workflow.
                </p>

                <div className="bg-gray-900/50 rounded p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Session:</span>
                    <span className="text-white font-medium">{activeSession.name}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Type:</span>
                    <span className="text-white">{typeLabel}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Duration:</span>
                    <span className="text-white font-mono">{formattedTime}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Plugins:</span>
                    <span className="text-white">{pluginCount}</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleCancelStop}
                  disabled={isStopping}
                  className="flex-1 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirmStop}
                  disabled={isStopping}
                  className="flex-1 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isStopping ? 'Stopping...' : 'Stop Session'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
