import { create } from 'zustand'
import { Session, SessionWithPlugins, SessionType } from '../../../shared/types'

interface SessionState {
  sessions: Session[]
  currentSession: SessionWithPlugins | null
  isLoading: boolean
  isCreating: boolean

  // Actions
  loadSessions: () => Promise<void>
  createSession: (
    name: string,
    projectName?: string,
    date?: string,
    description?: string,
    projectId?: string,
    sessionType?: SessionType
  ) => Promise<Session>
  loadSessionDetail: (sessionId: string) => Promise<void>
  updateSession: (id: string, updates: Partial<Session>) => Promise<void>
  deleteSession: (sessionId: string) => Promise<void>
  addPluginToSession: (sessionId: string, pluginId: string, notes?: string) => Promise<void>
  removePluginFromSession: (sessionId: string, pluginId: string) => Promise<void>
  clearCurrentSession: () => void
}

export const useSessionStore = create<SessionState>((set, get) => ({
  sessions: [],
  currentSession: null,
  isLoading: false,
  isCreating: false,

  loadSessions: async () => {
    set({ isLoading: true })
    try {
      const sessions = await window.api.sessions.getAll(50)
      set({ sessions, isLoading: false })
    } catch (error) {
      console.error('Error loading sessions:', error)
      set({ isLoading: false })
    }
  },

  createSession: async (name, projectName, date, description, projectId, sessionType) => {
    set({ isCreating: true })
    try {
      const session = await window.api.sessions.create(name, projectName, date, description)

      // Update session with type and projectId if provided
      if (sessionType || projectId) {
        await window.api.sessions.update(session.id, {
          session_type: sessionType || null,
          project_id: projectId || null
        })
      }

      // Reload to get updated session
      const updatedSession = await window.api.sessions.getById(session.id)
      const sessionToAdd = updatedSession || session

      set({
        sessions: [sessionToAdd, ...get().sessions],
        isCreating: false
      })

      return sessionToAdd
    } catch (error) {
      console.error('Error creating session:', error)
      set({ isCreating: false })
      throw error
    }
  },

  loadSessionDetail: async (sessionId) => {
    set({ isLoading: true })
    try {
      const session = await window.api.sessions.getById(sessionId)
      set({ currentSession: session, isLoading: false })
    } catch (error) {
      console.error('Error loading session detail:', error)
      set({ isLoading: false })
    }
  },

  updateSession: async (id, updates) => {
    try {
      await window.api.sessions.update(id, updates)
      // Refresh sessions list
      await get().loadSessions()
    } catch (error) {
      console.error('Error updating session:', error)
      throw error
    }
  },

  deleteSession: async (sessionId) => {
    try {
      await window.api.sessions.delete(sessionId)
      set({
        sessions: get().sessions.filter((s) => s.id !== sessionId),
        currentSession: get().currentSession?.id === sessionId ? null : get().currentSession
      })
    } catch (error) {
      console.error('Error deleting session:', error)
      throw error
    }
  },

  addPluginToSession: async (sessionId, pluginId, notes) => {
    try {
      await window.api.sessions.addPlugin(sessionId, pluginId, notes)
      // Reload session detail if currently viewing
      if (get().currentSession?.id === sessionId) {
        await get().loadSessionDetail(sessionId)
      }
    } catch (error) {
      console.error('Error adding plugin to session:', error)
      throw error
    }
  },

  removePluginFromSession: async (sessionId, pluginId) => {
    try {
      await window.api.sessions.removePlugin(sessionId, pluginId)
      // Reload session detail if currently viewing
      if (get().currentSession?.id === sessionId) {
        await get().loadSessionDetail(sessionId)
      }
    } catch (error) {
      console.error('Error removing plugin from session:', error)
      throw error
    }
  },

  clearCurrentSession: () => {
    set({ currentSession: null })
  }
}))
