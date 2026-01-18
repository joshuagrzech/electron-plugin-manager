import { ElectronAPI } from '@electron-toolkit/preload'
import { Plugin, YabridgeStatus, Preset } from '../shared/types'

interface PluginManagerAPI {
  platform: string
  getPlugins: () => Promise<Plugin[]>
  startScan: (directories: string[]) => Promise<void>
  selectDirectory: () => Promise<string[] | null>
  updatePluginAnnotations: (id: string, updates: Partial<Plugin>) => Promise<void>
  getAllManufacturers: () => Promise<string[]>
  getAllTags: () => Promise<{ id: number; name: string }[]>
  getPluginTags: (pluginId: string) => Promise<string[]>
  addPluginTag: (pluginId: string, tagName: string) => Promise<void>
  removePluginTag: (pluginId: string, tagName: string) => Promise<void>
  deleteTagGlobal: (tagName: string) => Promise<void>

  getPresetsForPlugin: (pluginId: string) => Promise<Preset[]>
  getAllPresets: () => Promise<Preset[]>
  upsertPreset: (preset: Preset) => Promise<void>
  scanPresets: (pluginId: string, directories: string[]) => Promise<void>
  
  yabridgeCheckInstall: () => Promise<boolean>
  yabridgeGetStatus: () => Promise<YabridgeStatus>
  yabridgeAddPath: (path: string) => Promise<void>
  yabridgeRemovePath: (path: string) => Promise<void>
  yabridgeSync: () => Promise<{ stdout: string; stderr: string }>
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: PluginManagerAPI
  }
}
