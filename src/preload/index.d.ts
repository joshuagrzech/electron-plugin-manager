import { ElectronAPI } from '@electron-toolkit/preload'
import { Plugin } from '../shared/types'

interface PluginManagerAPI {
  getPlugins: () => Promise<Plugin[]>
  startScan: (directories: string[]) => Promise<void>
  selectDirectory: () => Promise<string[] | null>
  updatePluginAnnotations: (id: string, updates: Partial<Plugin>) => Promise<void>
  getAllTags: () => Promise<{ id: number; name: string }[]>
  getPluginTags: (pluginId: string) => Promise<string[]>
  addPluginTag: (pluginId: string, tagName: string) => Promise<void>
  removePluginTag: (pluginId: string, tagName: string) => Promise<void>
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: PluginManagerAPI
  }
}
