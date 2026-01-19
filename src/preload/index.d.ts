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
  updatePresetAnnotations: (id: string, updates: Partial<Preset>) => Promise<void>
  getAllPresetTags: () => Promise<{ id: number; name: string }[]>
  addPresetTag: (presetId: string, tagName: string) => Promise<void>
  removePresetTag: (presetId: string, tagName: string) => Promise<void>
  associatePresetPlugin: (presetId: string, pluginId: string) => Promise<void>
  disassociatePresetPlugin: (presetId: string, pluginId: string) => Promise<void>
  scanPresets: (pluginId: string, directories: string[]) => Promise<void>
  scanAllPresets: () => Promise<void>
  createManualPreset: (pluginId: string, name: string) => Promise<void>
  movePreset: (presetId: string, targetDir: string, rootPath: string) => Promise<void>
  duplicatePreset: (presetId: string, newExtension: string) => Promise<void>
  addPluginPresetPath: (pluginId: string, path: string, type: 'factory' | 'user') => Promise<void>
  removePluginPresetPath: (pluginId: string, path: string) => Promise<void>

  yabridgeCheckInstall: () => Promise<boolean>
  yabridgeGetStatus: () => Promise<YabridgeStatus>
  yabridgeAddPath: (path: string) => Promise<void>
  yabridgeRemovePath: (path: string) => Promise<void>
  yabridgeSync: () => Promise<{ stdout: string; stderr: string }>
  yabridgeGetLastSync: () => Promise<string | null>

  getMaintenanceDiskUsage: () => Promise<number>
  getMaintenanceBrokenPaths: () => Promise<{
    count: number
    plugins: Array<{ id: string; name: string; path: string }>
  }>
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: PluginManagerAPI
  }
}
