
import { create } from 'zustand'

export type AppMode = 'find-sound' | 'maintenance'

interface AppState {
  activeMode: AppMode
  setActiveMode: (mode: AppMode) => void
}

export const useAppStore = create<AppState>((set) => ({
  activeMode: 'find-sound',
  setActiveMode: (mode) => set({ activeMode: mode })
}))
