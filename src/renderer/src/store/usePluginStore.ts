import { create } from 'zustand';
import { Plugin } from '../../../shared/types';

interface PluginState {
  plugins: Plugin[];
  isScanning: boolean;
  selectedPluginId: string | null;
  filter: 'all' | 'native' | 'bridged';
  isSettingsOpen: boolean;
  allTags: string[];
  allManufacturers: string[];
  selectedTags: string[];
  selectedCategories: string[];
  currentView: 'plugins' | 'presets';
  loadPlugins: () => Promise<void>;
  startScan: (directories: string[]) => Promise<void>;
  selectAndScan: () => Promise<void>;
  setSelectedPluginId: (id: string | null) => void;
  setFilter: (filter: 'all' | 'native' | 'bridged') => void;
  toggleTagFilter: (tag: string) => void;
  clearTagFilters: () => void;
  toggleCategoryFilter: (category: string) => void;
  clearCategoryFilters: () => void;
  setSettingsOpen: (isOpen: boolean) => void;
  setCurrentView: (view: 'plugins' | 'presets') => void;
  updatePlugin: (id: string, updates: Partial<Plugin>) => Promise<void>;
  addPresetPath: (pluginId: string, path: string, type: 'factory' | 'user') => Promise<void>;
  removePresetPath: (pluginId: string, path: string) => Promise<void>;
  loadAllTags: () => Promise<void>;
  loadAllManufacturers: () => Promise<void>;
  addTag: (pluginId: string, tag: string) => Promise<void>;
  removeTag: (pluginId: string, tag: string) => Promise<void>;
  deleteTagGlobal: (tag: string) => Promise<void>;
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

  loadPlugins: async () => {
    try {
      // @ts-ignore
      const plugins = await window.api.getPlugins();
      set({ plugins });
    } catch (error) {
      console.error('Failed to load plugins:', error);
    }
  },

  loadAllManufacturers: async () => {
    try {
      // @ts-ignore
      const manufacturers = await window.api.getAllManufacturers();
      set({ allManufacturers: manufacturers });
    } catch (error) {
      console.error('Failed to load all manufacturers:', error);
    }
  },

  loadAllTags: async () => {
    try {
      // @ts-ignore
      const tags = await window.api.getAllTags();
      set({ allTags: tags.map((t: any) => t.name) });
    } catch (error) {
      console.error('Failed to load all tags:', error);
    }
  },

  addTag: async (pluginId, tag) => {
    try {
      // @ts-ignore
      await window.api.addPluginTag(pluginId, tag);
      
      // Update local state
      set((state) => ({
        plugins: state.plugins.map((p) => {
          if (p.id === pluginId) {
            const currentTags = p.tags || [];
            if (!currentTags.includes(tag)) {
              return { ...p, tags: [...currentTags, tag] };
            }
          }
          return p;
        }),
        allTags: state.allTags.includes(tag) ? state.allTags : [...state.allTags, tag]
      }));
    } catch (error) {
      console.error('Failed to add tag:', error);
    }
  },

  removeTag: async (pluginId, tag) => {
    try {
      // @ts-ignore
      await window.api.removePluginTag(pluginId, tag);

      // Update local state
      set((state) => ({
        plugins: state.plugins.map((p) => {
          if (p.id === pluginId) {
            return { ...p, tags: (p.tags || []).filter((t) => t !== tag) };
          }
          return p;
        })
      }));
    } catch (error) {
      console.error('Failed to remove tag:', error);
    }
  },

  deleteTagGlobal: async (tag) => {
    try {
      // @ts-ignore
      await window.api.deleteTagGlobal(tag);

      // Update local state
      set((state) => ({
        plugins: state.plugins.map((p) => ({
          ...p,
          tags: (p.tags || []).filter((t) => t !== tag)
        })),
        allTags: state.allTags.filter((t) => t !== tag),
        selectedTags: state.selectedTags.filter((t) => t !== tag)
      }));
    } catch (error) {
      console.error('Failed to delete tag globally:', error);
    }
  },

  updatePlugin: async (id, updates) => {
    try {
      // 1. Update backend
      // @ts-ignore
      await window.api.updatePluginAnnotations(id, updates);

      // 2. Update local state optimistically
      set((state) => ({
        plugins: state.plugins.map((p) => (p.id === id ? { ...p, ...updates } : p))
      }));

      // 3. Refresh lists if relevant fields changed
      if (updates.manufacturer) {
        get().loadAllManufacturers();
      }
    } catch (error) {
      console.error('Failed to update plugin:', error);
    }
  },

  addPresetPath: async (pluginId, path, type) => {
    try {
      // 1. Validation
      const plugin = get().plugins.find(p => p.id === pluginId);
      if (plugin) {
        const factoryPath = type === 'factory' ? path : plugin.factory_preset_path;
        const userPaths = type === 'user' ? [...(plugin.user_preset_paths || []), path] : (plugin.user_preset_paths || []);
        
        if (factoryPath) {
          const isInvalid = userPaths.some(up => 
            up === factoryPath || up.startsWith(factoryPath + '/') || up.startsWith(factoryPath + '\\')
          );
          if (isInvalid) {
            throw new Error('A user preset folder cannot be the same as, or inside of the factory preset folder');
          }
        }
      }

      // 2. Persist
      // @ts-ignore
      await window.api.addPluginPresetPath(pluginId, path, type);
      
      // 3. Update local state
      set(state => ({
        plugins: state.plugins.map(p => {
          if (p.id === pluginId) {
            if (type === 'factory') {
              return { ...p, factory_preset_path: path };
            } else {
              const current = p.user_preset_paths || [];
              return { ...p, user_preset_paths: current.includes(path) ? current : [...current, path] };
            }
          }
          return p;
        })
      }));
    } catch (error: any) {
      console.error('Failed to add preset path:', error);
      throw error;
    }
  },

  removePresetPath: async (pluginId, path) => {
    try {
      // @ts-ignore
      await window.api.removePluginPresetPath(pluginId, path);
      
      set(state => ({
        plugins: state.plugins.map(p => {
          if (p.id === pluginId) {
            if (p.factory_preset_path === path) {
              return { ...p, factory_preset_path: undefined };
            } else {
              return { ...p, user_preset_paths: (p.user_preset_paths || []).filter(up => up !== path) };
            }
          }
          return p;
        })
      }));
    } catch (error) {
      console.error('Failed to remove preset path:', error);
    }
  },

  startScan: async (directories: string[]) => {
    set({ isScanning: true });
    try {
      // @ts-ignore
      await window.api.startScan(directories);
      // Refresh list after scan
      // @ts-ignore
      const plugins = await window.api.getPlugins();
      set({ plugins, isScanning: false });
    } catch (error) {
      console.error('Failed to scan:', error);
      set({ isScanning: false });
    }
  },

  selectAndScan: async () => {
    try {
      // @ts-ignore
      const directories = await window.api.selectDirectory();
      if (directories && directories.length > 0) {
        await get().startScan(directories);
      }
    } catch (error) {
      console.error('Failed to select directory:', error);
    }
  },

  setSelectedPluginId: (id: string | null) => {
    set({ selectedPluginId: id });
  },

  setFilter: (filter) => {
    set({ filter });
  },

  toggleTagFilter: (tag) => {
    set((state) => ({
      selectedTags: state.selectedTags.includes(tag)
        ? state.selectedTags.filter((t) => t !== tag)
        : [...state.selectedTags, tag]
    }));
  },

  clearTagFilters: () => {
    set({ selectedTags: [] });
  },

  toggleCategoryFilter: (category) => {
    set((state) => ({
      selectedCategories: state.selectedCategories.includes(category)
        ? state.selectedCategories.filter((c) => c !== category)
        : [...state.selectedCategories, category]
    }));
  },

  clearCategoryFilters: () => {
    set({ selectedCategories: [] });
  },

  setSettingsOpen: (isOpen) => {
    set({ isSettingsOpen: isOpen });
  },

  setCurrentView: (view) => {
    set({ currentView: view });
  }
}));
