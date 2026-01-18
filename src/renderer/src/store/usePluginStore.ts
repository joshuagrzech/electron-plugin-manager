import { create } from 'zustand';
import { Plugin } from '../../../shared/types';

interface PluginState {
  plugins: Plugin[];
  isScanning: boolean;
  selectedPluginId: string | null;
  filter: 'all' | 'native' | 'bridged';
  isSettingsOpen: boolean;
  loadPlugins: () => Promise<void>;
  startScan: (directories: string[]) => Promise<void>;
  selectAndScan: () => Promise<void>;
  setSelectedPluginId: (id: string | null) => void;
  setFilter: (filter: 'all' | 'native' | 'bridged') => void;
  setSettingsOpen: (isOpen: boolean) => void;
}

export const usePluginStore = create<PluginState>((set, get) => ({
  plugins: [],
  isScanning: false,
  selectedPluginId: null,
  filter: 'all',
  isSettingsOpen: false,

  loadPlugins: async () => {
    try {
      // @ts-ignore
      const plugins = await window.api.getPlugins();
      set({ plugins });
    } catch (error) {
      console.error('Failed to load plugins:', error);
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

  setSettingsOpen: (isOpen) => {
    set({ isSettingsOpen: isOpen });
  }
}));
