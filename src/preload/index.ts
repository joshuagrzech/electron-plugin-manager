import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// Custom APIs for renderer
const api = {
  platform: process.platform,
  getPlugins: (): Promise<any[]> => ipcRenderer.invoke('db:get-plugins'),
  startScan: (directories: string[]): Promise<void> => ipcRenderer.invoke('scanner:start', directories),
  selectDirectory: (): Promise<string[] | null> => ipcRenderer.invoke('dialog:openDirectory'),
  updatePluginAnnotations: (id: string, updates: any): Promise<void> => ipcRenderer.invoke('db:update-plugin-annotations', id, updates),
  getAllManufacturers: (): Promise<string[]> => ipcRenderer.invoke('db:get-all-manufacturers'),
  getAllTags: (): Promise<any[]> => ipcRenderer.invoke('db:get-all-tags'),
  getPluginTags: (pluginId: string): Promise<string[]> => ipcRenderer.invoke('db:get-plugin-tags', pluginId),
  addPluginTag: (pluginId: string, tagName: string): Promise<void> => ipcRenderer.invoke('db:add-plugin-tag', pluginId, tagName),
  removePluginTag: (pluginId: string, tagName: string): Promise<void> => ipcRenderer.invoke('db:remove-plugin-tag', pluginId, tagName),
  deleteTagGlobal: (tagName: string): Promise<void> => ipcRenderer.invoke('db:delete-tag-global', tagName),

  // Presets
  getPresetsForPlugin: (pluginId: string): Promise<any[]> => ipcRenderer.invoke('db:get-presets-for-plugin', pluginId),
  getAllPresets: (): Promise<any[]> => ipcRenderer.invoke('db:get-all-presets'),
  upsertPreset: (preset: any): Promise<void> => ipcRenderer.invoke('db:upsert-preset', preset),
  scanPresets: (pluginId: string, directories: string[]): Promise<void> => ipcRenderer.invoke('presets:scan', pluginId, directories),

  // Yabridge
  yabridgeCheckInstall: (): Promise<boolean> => ipcRenderer.invoke('yabridge:check-install'),
  yabridgeGetStatus: (): Promise<any> => ipcRenderer.invoke('yabridge:get-status'),
  yabridgeAddPath: (path: string): Promise<void> => ipcRenderer.invoke('yabridge:add-path', path),
  yabridgeRemovePath: (path: string): Promise<void> => ipcRenderer.invoke('yabridge:remove-path', path),
  yabridgeSync: (): Promise<{ stdout: string; stderr: string }> => ipcRenderer.invoke('yabridge:sync')
}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}
