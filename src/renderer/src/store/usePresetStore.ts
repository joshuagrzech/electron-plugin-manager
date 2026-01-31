import { create } from 'zustand'
import { Preset } from '../../../shared/types'

interface PresetState {
  presets: Preset[]
  isScanning: boolean
  searchQuery: string
  allTags: string[]
  selectedTags: string[]
  searchResults: Preset[]
  isSearching: boolean

  loadPresets: (pluginId?: string) => Promise<void>
  loadAllTags: () => Promise<void>
  setSearchQuery: (query: string) => void
  toggleTagFilter: (tag: string) => void
  clearTagFilters: () => void
  searchPresetsWithFilters: (textQuery: string, tagFilters: string[]) => Promise<void>
  clearSearch: () => void
  scanPresets: (pluginId: string, directories: string[]) => Promise<void>
  scanAllPresets: () => Promise<void>
  updatePreset: (preset: Preset) => Promise<void>
  updatePresetAnnotations: (id: string, updates: Partial<Preset>) => Promise<void>
  addTag: (presetId: string, tag: string) => Promise<void>
  removeTag: (presetId: string, tag: string) => Promise<void>
  associatePlugin: (presetId: string, pluginId: string) => Promise<void>
  disassociatePlugin: (presetId: string, pluginId: string) => Promise<void>
  movePreset: (presetId: string, targetDir: string, rootPath: string) => Promise<void>
  duplicatePreset: (presetId: string, newExtension: string) => Promise<void>
  createManualPreset: (pluginId: string, name: string) => Promise<void>
}

export const usePresetStore = create<PresetState>((set, get) => ({
  presets: [],
  isScanning: false,
  searchQuery: '',
  allTags: [],
  selectedTags: [],
  searchResults: [],
  isSearching: false,

  loadPresets: async (pluginId) => {
    try {
      const presets = pluginId
        ? await window.api.getPresetsForPlugin(pluginId)
        : await window.api.getAllPresets()
      set({ presets })
    } catch (error) {
      console.error('Failed to load presets:', error)
    }
  },

  loadAllTags: async () => {
    try {
      const tags = await window.api.getAllPresetTags()
      set({ allTags: tags.map((t) => t.name) })
    } catch (error) {
      console.error('Failed to load preset tags:', error)
    }
  },

  setSearchQuery: (query) => {
    set({ searchQuery: query })
  },

  toggleTagFilter: (tag) => {
    set((state) => ({
      selectedTags: state.selectedTags.includes(tag)
        ? state.selectedTags.filter((t) => t !== tag)
        : [...state.selectedTags, tag]
    }))
  },

  clearTagFilters: () => {
    set({ selectedTags: [] })
  },

  searchPresetsWithFilters: async (textQuery, tagFilters) => {
    set({ isSearching: true })
    try {
      // Use backend FTS5 search instead of client-side filter
      const query = textQuery.trim() || null
      const results = await window.api.searchPresets(query, tagFilters, 100)

      set({
        searchResults: results,
        searchQuery: textQuery,
        selectedTags: tagFilters
      })
    } catch (error) {
      console.error('Preset search failed:', error)
      set({ searchResults: [] })
    } finally {
      set({ isSearching: false })
    }
  },

  clearSearch: () =>
    set({
      searchQuery: '',
      selectedTags: [],
      searchResults: []
    }),

  scanPresets: async (pluginId, directories) => {
    set({ isScanning: true })
    try {
      await window.api.scanPresets(pluginId, directories)
      await get().loadPresets(pluginId)
    } catch (error) {
      console.error('Failed to scan presets:', error)
    } finally {
      set({ isScanning: false })
    }
  },

  scanAllPresets: async () => {
    set({ isScanning: true })
    try {
      await window.api.scanAllPresets()
      await get().loadPresets()
    } catch (error) {
      console.error('Failed to scan all presets:', error)
    } finally {
      set({ isScanning: false })
    }
  },

  updatePreset: async (preset) => {
    try {
      await window.api.upsertPreset(preset)
      set((state) => ({
        presets: state.presets.map((p) => (p.id === preset.id ? preset : p))
      }))
    } catch (error) {
      console.error('Failed to update preset:', error)
    }
  },

  updatePresetAnnotations: async (id, updates) => {
    try {
      await window.api.updatePresetAnnotations(id, updates)
      set((state) => ({
        presets: state.presets.map((p) => (p.id === id ? { ...p, ...updates } : p))
      }))
    } catch (error) {
      console.error('Failed to update preset annotations:', error)
    }
  },

  addTag: async (presetId, tag) => {
    try {
      await window.api.addPresetTag(presetId, tag)
      set((state) => ({
        presets: state.presets.map((p) => {
          if (p.id === presetId) {
            const currentTags = p.tags || []
            if (!currentTags.includes(tag)) return { ...p, tags: [...currentTags, tag] }
          }
          return p
        }),
        allTags: state.allTags.includes(tag) ? state.allTags : [...state.allTags, tag]
      }))
    } catch (error) {
      console.error('Failed to add preset tag:', error)
    }
  },

  removeTag: async (presetId, tag) => {
    try {
      await window.api.removePresetTag(presetId, tag)
      set((state) => ({
        presets: state.presets.map((p) => {
          if (p.id === presetId) {
            return { ...p, tags: (p.tags || []).filter((t) => t !== tag) }
          }
          return p
        })
      }))
    } catch (error) {
      console.error('Failed to remove preset tag:', error)
    }
  },

  associatePlugin: async (presetId, pluginId) => {
    try {
      await window.api.associatePresetPlugin(presetId, pluginId)
      // Refresh current list if in centralized view? Or just update local object
      // For now, reload presets if we are in a plugin-specific view
    } catch (error) {
      console.error('Failed to associate plugin:', error)
    }
  },

  disassociatePlugin: async (presetId, pluginId) => {
    try {
      await window.api.disassociatePresetPlugin(presetId, pluginId)
    } catch (error) {
      console.error('Failed to disassociate plugin:', error)
    }
  },

  movePreset: async (presetId, targetDir, rootPath) => {
    try {
      await window.api.movePreset(presetId, targetDir, rootPath)
      await get().loadPresets()
    } catch (error) {
      console.error('Failed to move preset:', error)
    }
  },

  duplicatePreset: async (presetId, newExtension) => {
    try {
      await window.api.duplicatePreset(presetId, newExtension)
      await get().loadPresets()
    } catch (error) {
      console.error('Failed to duplicate preset:', error)
    }
  },

  createManualPreset: async (pluginId, name) => {
    try {
      await window.api.createManualPreset(pluginId, name)
      await get().loadPresets(pluginId)
    } catch (error: unknown) {
      console.error('Failed to create manual preset:', error)
      throw error
    }
  }
}))
