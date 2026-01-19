import { create } from 'zustand'

export type AppMode = 'make-sound' | 'find-sound' | 'maintenance' | 'session-prep' | 'explore'

interface AppState {
  activeMode: AppMode
  setActiveMode: (mode: AppMode) => void
}

export const useAppStore = create<AppState>((set) => ({
  activeMode: 'make-sound',
  setActiveMode: (mode) => set({ activeMode: mode })
}))
