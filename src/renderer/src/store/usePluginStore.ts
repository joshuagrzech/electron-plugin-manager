import { create } from 'zustand';
import { Plugin } from '../../../shared/types';

interface PluginState {
  plugins: Plugin[];
  isScanning: boolean;
  selectedPluginId: string | null;
  loadPlugins: () => Promise<void>;
  startScan: (directories: string[]) => Promise<void>;
  selectAndScan: () => Promise<void>;
  setSelectedPluginId: (id: string | null) => void;
}

export const usePluginStore = create<PluginState>((set, get) => ({
  plugins: [],
  isScanning: false,
  selectedPluginId: null,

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
  }
}));
