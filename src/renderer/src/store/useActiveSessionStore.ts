import { create } from 'zustand'
import type { SessionWithPlugins } from '../../../shared/types'

interface ActiveSessionState {
  activeSession: SessionWithPlugins | null
  startTime: number | null
  elapsedSeconds: number
  timerInterval: NodeJS.Timeout | null

  // Actions
  startSession: (session: SessionWithPlugins) => void
  stopSession: () => Promise<void>
  addPluginToSession: (pluginId: string) => Promise<void>
  updateElapsedTime: () => void
  loadActiveSession: () => Promise<void>
  clearTimer: () => void
}

export const useActiveSessionStore = create<ActiveSessionState>((set, get) => ({
  activeSession: null,
  startTime: null,
  elapsedSeconds: 0,
  timerInterval: null,

  startSession: (session: SessionWithPlugins) => {
    // Clear any existing timer
    get().clearTimer()

    const startTime = Date.now()

    // Start timer interval (updates every second)
    const interval = setInterval(() => {
      get().updateElapsedTime()
    }, 1000)

    set({
      activeSession: session,
      startTime,
      elapsedSeconds: 0,
      timerInterval: interval
    })
  },

  stopSession: async () => {
    const { activeSession, timerInterval } = get()

    if (!activeSession) {
      return
    }

    // Stop the session via IPC
    try {
      await window.api.sessions.stopSession(activeSession.id)

      // Clear timer
      if (timerInterval) {
        clearInterval(timerInterval)
      }

      // Clear state
      set({
        activeSession: null,
        startTime: null,
        elapsedSeconds: 0,
        timerInterval: null
      })
    } catch (error) {
      console.error('Failed to stop session:', error)
      throw error
    }
  },

  addPluginToSession: async (pluginId: string) => {
    const { activeSession } = get()

    if (!activeSession) {
      return
    }

    // Check if plugin already in session
    if (activeSession.plugins.some((p) => p.id === pluginId)) {
      return // Already added
    }

    try {
      // Add plugin via IPC
      await window.api.sessions.addPlugin(activeSession.id, pluginId)

      // Fetch updated session to get plugin details
      const updatedSession = await window.api.sessions.getById(activeSession.id)

      if (updatedSession) {
        set({ activeSession: updatedSession })
      }
    } catch (error) {
      console.error('Failed to add plugin to session:', error)
      throw error
    }
  },

  updateElapsedTime: () => {
    const { startTime, activeSession } = get()

    if (!startTime || !activeSession) {
      return
    }

    const elapsedMs = Date.now() - startTime
    const elapsedSeconds = Math.floor(elapsedMs / 1000)

    set({ elapsedSeconds })
  },

  loadActiveSession: async () => {
    try {
      const session = await window.api.sessions.getActive()

      if (!session) {
        return
      }

      // Check if session is too old (> 12 hours)
      const startedAt = session.started_at ? new Date(session.started_at).getTime() : Date.now()
      const hoursSinceStart = (Date.now() - startedAt) / (1000 * 60 * 60)

      if (hoursSinceStart > 12) {
        // Auto-stop old session
        console.log('Auto-stopping old session (> 12 hours)')
        await window.api.sessions.stopSession(session.id)
        return
      }

      // Calculate elapsed time based on started_at
      const elapsedMs = Date.now() - startedAt
      const elapsedSeconds = Math.floor(elapsedMs / 1000)

      // Start timer interval
      const interval = setInterval(() => {
        get().updateElapsedTime()
      }, 1000)

      set({
        activeSession: session as SessionWithPlugins,
        startTime: startedAt,
        elapsedSeconds,
        timerInterval: interval
      })
    } catch (error) {
      console.error('Failed to load active session:', error)
    }
  },

  clearTimer: () => {
    const { timerInterval } = get()

    if (timerInterval) {
      clearInterval(timerInterval)
      set({ timerInterval: null })
    }
  }
}))

// Helper function to format elapsed seconds as HH:MM:SS
export const formatElapsedTime = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60

  return [
    hours.toString().padStart(2, '0'),
    minutes.toString().padStart(2, '0'),
    secs.toString().padStart(2, '0')
  ].join(':')
}
