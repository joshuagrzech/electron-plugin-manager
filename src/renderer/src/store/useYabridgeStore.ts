import { create } from 'zustand'
import { YabridgeStatus } from '../../../shared/types'

interface YabridgeState {
  installed: boolean
  version: string
  paths: string[]
  isSyncing: boolean
  syncOutput: string
  
  checkInstallation: () => Promise<void>
  getStatus: () => Promise<void>
  addPath: (path: string) => Promise<void>
  removePath: (path: string) => Promise<void>
  sync: () => Promise<void>
}

export const useYabridgeStore = create<YabridgeState>((set, get) => ({
  installed: false,
  version: '',
  paths: [],
  isSyncing: false,
  syncOutput: '',

  checkInstallation: async () => {
    const installed = await window.api.yabridgeCheckInstall()
    set({ installed })
    if (installed) {
      get().getStatus()
    }
  },

  getStatus: async () => {
    const status = await window.api.yabridgeGetStatus()
    set({ version: status.version, paths: status.paths })
  },

  addPath: async (path) => {
    await window.api.yabridgeAddPath(path)
    get().getStatus()
  },

  removePath: async (path) => {
    await window.api.yabridgeRemovePath(path)
    get().getStatus()
  },

  sync: async () => {
    set({ isSyncing: true, syncOutput: '' })
    try {
      const { stdout, stderr } = await window.api.yabridgeSync()
      set({ syncOutput: stdout + (stderr ? '\nERROR:\n' + stderr : '') })
    } catch (e: any) {
      set({ syncOutput: `Error: ${e.message}` })
    } finally {
      set({ isSyncing: false })
    }
  }
}))
