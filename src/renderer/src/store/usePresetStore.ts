import { create } from 'zustand'
import { Preset } from '../../../shared/types'

interface PresetState {
  presets: Preset[]
  isScanning: boolean
  searchQuery: string
  
  loadPresets: (pluginId?: string) => Promise<void>
  setSearchQuery: (query: string) => void
  scanPresets: (pluginId: string, directories: string[]) => Promise<void>
  updatePreset: (preset: Preset) => Promise<void>
}

export const usePresetStore = create<PresetState>((set, get) => ({
  presets: [],
  isScanning: false,
  searchQuery: '',

  loadPresets: async (pluginId) => {
    try {
      // @ts-ignore
      const presets = pluginId 
        ? await window.api.getPresetsForPlugin(pluginId)
        : await window.api.getAllPresets()
      set({ presets })
    } catch (error) {
      console.error('Failed to load presets:', error)
    }
  },

  setSearchQuery: (query) => {
    set({ searchQuery: query })
  },

  scanPresets: async (pluginId, directories) => {
    set({ isScanning: true })
    try {
      // @ts-ignore
      await window.api.scanPresets(pluginId, directories)
      await get().loadPresets(pluginId)
    } catch (error) {
      console.error('Failed to scan presets:', error)
    } finally {
      set({ isScanning: false })
    }
  },

  updatePreset: async (preset) => {
    try {
      // @ts-ignore
      await window.api.upsertPreset(preset)
      set((state) => ({
        presets: state.presets.map((p) => (p.id === preset.id ? preset : p))
      }))
    } catch (error) {
      console.error('Failed to update preset:', error)
    }
  }
}))
