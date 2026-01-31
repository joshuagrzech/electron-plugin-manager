import { create } from 'zustand'
import { Plugin } from '../../../shared/types'

interface PluginState {
  plugins: Plugin[]
  isScanning: boolean
  selectedPluginId: string | null
  filter: 'all' | 'native' | 'bridged' | 'favorites'
  isSettingsOpen: boolean
  allTags: string[]
  allManufacturers: string[]
  selectedTags: string[]
  selectedCategories: string[]
  currentView: 'plugins' | 'presets'
  scanPaths: string[]
  loadPlugins: () => Promise<void>
  startScan: (directories?: string[]) => Promise<void>
  selectAndScan: () => Promise<void>
  addScanPath: (path: string) => void
  removeScanPath: (path: string) => void
  setSelectedPluginId: (id: string | null) => void
  setFilter: (filter: 'all' | 'native' | 'bridged' | 'favorites') => void
  toggleTagFilter: (tag: string) => void
  clearTagFilters: () => void
  toggleCategoryFilter: (category: string) => void
  clearCategoryFilters: () => void
  setSettingsOpen: (isOpen: boolean) => void
  setCurrentView: (view: 'plugins' | 'presets') => void
  updatePlugin: (id: string, updates: Partial<Plugin>) => Promise<void>
  addPresetPath: (pluginId: string, path: string, type: 'factory' | 'user') => Promise<void>
  removePresetPath: (pluginId: string, path: string) => Promise<void>
  loadAllTags: () => Promise<void>
  loadAllManufacturers: () => Promise<void>
  addTag: (pluginId: string, tag: string) => Promise<void>
  removeTag: (pluginId: string, tag: string) => Promise<void>
  deleteTagGlobal: (tag: string) => Promise<void>
  updatePluginKnowledgeBase: (id: string, field: 'description' | 'how_to' | 'best_practices', value: string) => Promise<void>
  searchPlugins: (query: string) => Promise<Plugin[]>
}

export const usePluginStore = create<PluginState>((set, get) => ({
  plugins: [],
  isScanning: false,
  selectedPluginId: null,
  filter: 'all',
  isSettingsOpen: false,
  allTags: [],
  allManufacturers: [],
  selectedTags: [],
  selectedCategories: [],
  currentView: 'plugins',
  scanPaths: JSON.parse(localStorage.getItem('scanPaths') || '[]'),

  loadPlugins: async () => {
    try {
      const plugins = await window.api.getPlugins()
      set({ plugins })

      // Auto-include yabridge paths on Linux
      if (window.api.platform === 'linux') {
        try {
          const isInstalled = await window.api.yabridgeCheckInstall()
          if (isInstalled) {
            const status = await window.api.yabridgeGetStatus()
            const currentPaths = get().scanPaths
            const newPaths = [...new Set([...currentPaths, ...status.paths])]
            if (newPaths.length > currentPaths.length) {
              set({ scanPaths: newPaths })
              localStorage.setItem('scanPaths', JSON.stringify(newPaths))
            }
          }
        } catch (e) {
          console.error('Failed to auto-include yabridge paths:', e)
        }
      }
    } catch (error) {
      console.error('Failed to load plugins:', error)
    }
  },

  addScanPath: (path) => {
    const newPaths = [...new Set([...get().scanPaths, path])]
    set({ scanPaths: newPaths })
    localStorage.setItem('scanPaths', JSON.stringify(newPaths))
  },

  removeScanPath: (path) => {
    const newPaths = get().scanPaths.filter((p) => p !== path)
    set({ scanPaths: newPaths })
    localStorage.setItem('scanPaths', JSON.stringify(newPaths))
  },

  loadAllManufacturers: async () => {
    try {
      const manufacturers = await window.api.getAllManufacturers()
      set({ allManufacturers: manufacturers })
    } catch (error) {
      console.error('Failed to load all manufacturers:', error)
    }
  },

  loadAllTags: async () => {
    try {
      const tags = await window.api.getAllTags()
      set({ allTags: tags.map((t) => t.name) })
    } catch (error) {
      console.error('Failed to load all tags:', error)
    }
  },

  addTag: async (pluginId, tag) => {
    try {
      await window.api.addPluginTag(pluginId, tag)

      // Update local state
      set((state) => ({
        plugins: state.plugins.map((p) => {
          if (p.id === pluginId) {
            const currentTags = p.tags || []
            if (!currentTags.includes(tag)) {
              return { ...p, tags: [...currentTags, tag] }
            }
          }
          return p
        }),
        allTags: state.allTags.includes(tag) ? state.allTags : [...state.allTags, tag]
      }))
    } catch (error) {
      console.error('Failed to add tag:', error)
    }
  },

  removeTag: async (pluginId, tag) => {
    try {
      await window.api.removePluginTag(pluginId, tag)

      // Update local state
      set((state) => ({
        plugins: state.plugins.map((p) => {
          if (p.id === pluginId) {
            return { ...p, tags: (p.tags || []).filter((t) => t !== tag) }
          }
          return p
        })
      }))
    } catch (error) {
      console.error('Failed to remove tag:', error)
    }
  },

  deleteTagGlobal: async (tag) => {
    try {
      await window.api.deleteTagGlobal(tag)

      // Update local state
      set((state) => ({
        plugins: state.plugins.map((p) => ({
          ...p,
          tags: (p.tags || []).filter((t) => t !== tag)
        })),
        allTags: state.allTags.filter((t) => t !== tag),
        selectedTags: state.selectedTags.filter((t) => t !== tag)
      }))
    } catch (error) {
      console.error('Failed to delete tag globally:', error)
    }
  },

  updatePlugin: async (id, updates) => {
    try {
      // 1. Update backend
      await window.api.updatePluginAnnotations(id, updates)

      // 2. Update local state optimistically
      set((state) => ({
        plugins: state.plugins.map((p) => (p.id === id ? { ...p, ...updates } : p))
      }))

      // 3. Refresh lists if relevant fields changed
      if (updates.manufacturer) {
        get().loadAllManufacturers()
      }
    } catch (error) {
      console.error('Failed to update plugin:', error)
    }
  },

  addPresetPath: async (pluginId, path, type) => {
    try {
      // 1. Validation
      const plugin = get().plugins.find((p) => p.id === pluginId)
      if (plugin) {
        const factoryPath = type === 'factory' ? path : plugin.factory_preset_path
        const userPaths =
          type === 'user'
            ? [...(plugin.user_preset_paths || []), path]
            : plugin.user_preset_paths || []

        if (factoryPath) {
          const isInvalid = userPaths.some(
            (up) =>
              up === factoryPath ||
              up.startsWith(factoryPath + '/') ||
              up.startsWith(factoryPath + '\\')
          )
          if (isInvalid) {
            throw new Error(
              'A user preset folder cannot be the same as, or inside of the factory preset folder'
            )
          }
        }
      }

      // 2. Persist
      await window.api.addPluginPresetPath(pluginId, path, type)

      // 3. Update local state
      set((state) => ({
        plugins: state.plugins.map((p) => {
          if (p.id === pluginId) {
            if (type === 'factory') {
              return { ...p, factory_preset_path: path }
            } else {
              const current = p.user_preset_paths || []
              return {
                ...p,
                user_preset_paths: current.includes(path) ? current : [...current, path]
              }
            }
          }
          return p
        })
      }))
    } catch (error: unknown) {
      console.error('Failed to add preset path:', error)
      throw error
    }
  },

  removePresetPath: async (pluginId, path) => {
    try {
      await window.api.removePluginPresetPath(pluginId, path)

      set((state) => ({
        plugins: state.plugins.map((p) => {
          if (p.id === pluginId) {
            if (p.factory_preset_path === path) {
              return { ...p, factory_preset_path: undefined }
            } else {
              return {
                ...p,
                user_preset_paths: (p.user_preset_paths || []).filter((up) => up !== path)
              }
            }
          }
          return p
        })
      }))
    } catch (error) {
      console.error('Failed to remove preset path:', error)
    }
  },

  startScan: async (directories) => {
    set({ isScanning: true })
    try {
      const pathsToScan = directories || get().scanPaths
      if (pathsToScan.length === 0) {
        throw new Error('No scan paths configured')
      }
      await window.api.startScan(pathsToScan)
      // Refresh list after scan
      const plugins = await window.api.getPlugins()
      set({ plugins, isScanning: false })
    } catch (error) {
      console.error('Failed to scan:', error)
      set({ isScanning: false })
      throw error
    }
  },

  selectAndScan: async () => {
    try {
      const directories = await window.api.selectDirectory()
      if (directories && directories.length > 0) {
        // Add to permanent paths
        directories.forEach((dir) => get().addScanPath(dir))
        await get().startScan()
      }
    } catch (error) {
      console.error('Failed to select directory:', error)
    }
  },

  setSelectedPluginId: (id: string | null) => {
    set({ selectedPluginId: id })
  },

  setFilter: (filter) => {
    set({ filter })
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

  toggleCategoryFilter: (category) => {
    set((state) => ({
      selectedCategories: state.selectedCategories.includes(category)
        ? state.selectedCategories.filter((c) => c !== category)
        : [...state.selectedCategories, category]
    }))
  },

  clearCategoryFilters: () => {
    set({ selectedCategories: [] })
  },

  setSettingsOpen: (isOpen) => {
    set({ isSettingsOpen: isOpen })
  },

  setCurrentView: (view) => {
    set({ currentView: view })
  },

  updatePluginKnowledgeBase: async (id, field, value) => {
    try {
      await window.api.updatePluginKnowledgeBase(id, { [field]: value })

      // Update local state
      set(state => ({
        plugins: state.plugins.map(p =>
          p.id === id ? { ...p, [field]: value } : p
        )
      }))
    } catch (error) {
      console.error('Failed to update plugin knowledge base:', error)
    }
  },

  searchPlugins: async (query) => {
    try {
      return await window.api.searchPlugins(query, 50)
    } catch (error) {
      console.error('Failed to search plugins:', error)
      return []
    }
  }
}))
