import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'
import {
  Plugin,
  Preset,
  Tag,
  YabridgeStatus,
  Session,
  SessionWithPlugins,
  Project,
  ProjectWithStats,
  SessionType,
  SessionTypeStats,
  AnalyticsSummary,
  SessionTypeBreakdown,
  ProjectBreakdown,
  DurationStats,
  PluginUsage,
  VendorStats,
  PluginWithLastUsed
} from '../shared/types'

// Custom APIs for renderer
const api = {
  platform: process.platform,
  getPlugins: (): Promise<Plugin[]> => ipcRenderer.invoke('db:get-plugins'),
  startScan: (directories: string[]): Promise<void> =>
    ipcRenderer.invoke('scanner:start', directories),
  selectDirectory: (): Promise<string[] | null> => ipcRenderer.invoke('dialog:openDirectory'),
  updatePluginAnnotations: (
    id: string,
    updates: Partial<Pick<Plugin, 'rating' | 'notes' | 'is_favorite' | 'manufacturer' | 'category'>>
  ): Promise<void> => ipcRenderer.invoke('db:update-plugin-annotations', id, updates),
  getAllManufacturers: (): Promise<string[]> => ipcRenderer.invoke('db:get-all-manufacturers'),
  getAllTags: (): Promise<Tag[]> => ipcRenderer.invoke('db:get-all-tags'),
  getPluginTags: (pluginId: string): Promise<string[]> =>
    ipcRenderer.invoke('db:get-plugin-tags', pluginId),
  addPluginTag: (pluginId: string, tagName: string): Promise<void> =>
    ipcRenderer.invoke('db:add-plugin-tag', pluginId, tagName),
  removePluginTag: (pluginId: string, tagName: string): Promise<void> =>
    ipcRenderer.invoke('db:remove-plugin-tag', pluginId, tagName),
  deleteTagGlobal: (tagName: string): Promise<void> =>
    ipcRenderer.invoke('db:delete-tag-global', tagName),

  // Knowledge Base
  searchPlugins: (query: string, limit?: number): Promise<Plugin[]> =>
    ipcRenderer.invoke('plugins:search', query, limit),
  updatePluginKnowledgeBase: (
    id: string,
    updates: {
      description?: string
      how_to?: string
      best_practices?: string
    }
  ): Promise<void> => ipcRenderer.invoke('plugins:updateKnowledgeBase', id, updates),

  // Presets
  getPresetsForPlugin: (pluginId: string): Promise<Preset[]> =>
    ipcRenderer.invoke('db:get-presets-for-plugin', pluginId),
  getAllPresets: (): Promise<Preset[]> => ipcRenderer.invoke('db:get-all-presets'),
  upsertPreset: (preset: Partial<Preset>): Promise<void> =>
    ipcRenderer.invoke('db:upsert-preset', preset),
  updatePresetAnnotations: (
    id: string,
    updates: Partial<Pick<Preset, 'rating' | 'notes' | 'is_favorite' | 'category'>>
  ): Promise<void> => ipcRenderer.invoke('db:update-preset-annotations', id, updates),
  getAllPresetTags: (): Promise<Tag[]> => ipcRenderer.invoke('db:get-all-preset-tags'),
  addPresetTag: (presetId: string, tagName: string): Promise<void> =>
    ipcRenderer.invoke('db:add-preset-tag', presetId, tagName),
  removePresetTag: (presetId: string, tagName: string): Promise<void> =>
    ipcRenderer.invoke('db:remove-preset-tag', presetId, tagName),
  associatePresetPlugin: (presetId: string, pluginId: string): Promise<void> =>
    ipcRenderer.invoke('db:associate-preset-plugin', presetId, pluginId),
  disassociatePresetPlugin: (presetId: string, pluginId: string): Promise<void> =>
    ipcRenderer.invoke('db:disassociate-preset-plugin', presetId, pluginId),
  scanPresets: (pluginId: string, directories: string[]): Promise<void> =>
    ipcRenderer.invoke('presets:scan', pluginId, directories),
  scanAllPresets: (): Promise<void> => ipcRenderer.invoke('presets:scan-all'),
  createManualPreset: (pluginId: string, name: string): Promise<void> =>
    ipcRenderer.invoke('presets:create-manual', pluginId, name),
  movePreset: (presetId: string, targetDir: string, rootPath: string): Promise<void> =>
    ipcRenderer.invoke('presets:move', presetId, targetDir, rootPath),
  duplicatePreset: (presetId: string, newExtension: string): Promise<void> =>
    ipcRenderer.invoke('presets:duplicate', presetId, newExtension),
  addPluginPresetPath: (pluginId: string, path: string, type: 'factory' | 'user'): Promise<void> =>
    ipcRenderer.invoke('db:add-plugin-preset-path', pluginId, path, type),
  removePluginPresetPath: (pluginId: string, path: string): Promise<void> =>
    ipcRenderer.invoke('db:remove-plugin-preset-path', pluginId, path),
  searchPresets: (
    textQuery: string | null,
    tagFilters: string[],
    limit?: number
  ): Promise<Preset[]> => ipcRenderer.invoke('presets:search', textQuery, tagFilters, limit),
  getPresetPaths: (pluginId: string): Promise<{ path: string; type: string }[]> =>
    ipcRenderer.invoke('presets:getPaths', pluginId),
  addPresetPath: (pluginId: string, path: string, type: 'factory' | 'user'): Promise<void> =>
    ipcRenderer.invoke('presets:addPath', pluginId, path, type),
  removePresetPath: (pluginId: string, path: string): Promise<void> =>
    ipcRenderer.invoke('presets:removePath', pluginId, path),
  selectFolder: (): Promise<string | null> => ipcRenderer.invoke('dialog:selectFolder'),

  // Yabridge
  yabridgeCheckInstall: (): Promise<boolean> => ipcRenderer.invoke('yabridge:check-install'),
  yabridgeGetStatus: (): Promise<YabridgeStatus> => ipcRenderer.invoke('yabridge:get-status'),
  yabridgeAddPath: (path: string): Promise<void> => ipcRenderer.invoke('yabridge:add-path', path),
  yabridgeRemovePath: (path: string): Promise<void> =>
    ipcRenderer.invoke('yabridge:remove-path', path),
  yabridgeSync: (): Promise<{ stdout: string; stderr: string }> =>
    ipcRenderer.invoke('yabridge:sync'),
  yabridgeGetLastSync: (): Promise<string | null> => ipcRenderer.invoke('yabridge:last-sync'),

  // Maintenance
  getMaintenanceDiskUsage: (): Promise<number> => ipcRenderer.invoke('maintenance:disk-usage'),
  getMaintenanceBrokenPaths: (): Promise<{
    count: number
    plugins: Array<{ id: string; name: string; path: string }>
  }> => ipcRenderer.invoke('maintenance:broken-paths'),

  // Sessions
  sessions: {
    getAll: (limit?: number): Promise<Session[]> => ipcRenderer.invoke('sessions:getAll', limit),
    getById: (sessionId: string): Promise<SessionWithPlugins | null> =>
      ipcRenderer.invoke('sessions:getById', sessionId),
    create: (
      name: string,
      projectName?: string,
      date?: string,
      description?: string
    ): Promise<Session> =>
      ipcRenderer.invoke('sessions:create', name, projectName, date, description),
    update: (id: string, updates: Partial<Session>): Promise<void> =>
      ipcRenderer.invoke('sessions:update', id, updates),
    delete: (sessionId: string): Promise<void> => ipcRenderer.invoke('sessions:delete', sessionId),
    addPlugin: (sessionId: string, pluginId: string, notes?: string): Promise<void> =>
      ipcRenderer.invoke('sessions:addPlugin', sessionId, pluginId, notes),
    removePlugin: (sessionId: string, pluginId: string): Promise<void> =>
      ipcRenderer.invoke('sessions:removePlugin', sessionId, pluginId),

    // Enhanced methods
    startSession: (
      name: string,
      sessionType?: SessionType,
      projectId?: string,
      description?: string
    ): Promise<Session> =>
      ipcRenderer.invoke('sessions:startSession', name, sessionType, projectId, description),
    stopSession: (sessionId: string): Promise<Session | null> =>
      ipcRenderer.invoke('sessions:stopSession', sessionId),
    getActive: (): Promise<Session | null> => ipcRenderer.invoke('sessions:getActive'),
    getByType: (sessionType: SessionType): Promise<Session[]> =>
      ipcRenderer.invoke('sessions:getByType', sessionType),
    getTypeStats: (): Promise<SessionTypeStats[]> => ipcRenderer.invoke('sessions:getTypeStats'),

    // Tag methods
    addTag: (sessionId: string, tagName: string): Promise<void> =>
      ipcRenderer.invoke('sessions:addTag', sessionId, tagName),
    removeTag: (sessionId: string, tagName: string): Promise<void> =>
      ipcRenderer.invoke('sessions:removeTag', sessionId, tagName),
    getTags: (sessionId: string): Promise<string[]> =>
      ipcRenderer.invoke('sessions:getTags', sessionId),
    getAllTags: (): Promise<string[]> => ipcRenderer.invoke('sessions:getAllTags')
  },

  // Projects
  projects: {
    getAll: (includeArchived?: boolean): Promise<Project[]> =>
      ipcRenderer.invoke('projects:getAll', includeArchived),
    getAllWithStats: (includeArchived?: boolean): Promise<ProjectWithStats[]> =>
      ipcRenderer.invoke('projects:getAllWithStats', includeArchived),
    getById: (projectId: string): Promise<ProjectWithStats | null> =>
      ipcRenderer.invoke('projects:getById', projectId),
    create: (name: string, description?: string, color?: string): Promise<Project> =>
      ipcRenderer.invoke('projects:create', name, description, color),
    update: (id: string, updates: Partial<Project>): Promise<void> =>
      ipcRenderer.invoke('projects:update', id, updates),
    delete: (projectId: string): Promise<void> => ipcRenderer.invoke('projects:delete', projectId),
    archive: (projectId: string): Promise<void> =>
      ipcRenderer.invoke('projects:archive', projectId),
    unarchive: (projectId: string): Promise<void> =>
      ipcRenderer.invoke('projects:unarchive', projectId),
    getSessions: (projectId: string): Promise<Session[]> =>
      ipcRenderer.invoke('projects:getSessions', projectId)
  },

  analytics: {
    getSummary: (): Promise<AnalyticsSummary> => ipcRenderer.invoke('analytics:getSummary'),
    getTimeByType: (): Promise<SessionTypeBreakdown[]> =>
      ipcRenderer.invoke('analytics:getTimeByType'),
    getTimeByProject: (): Promise<ProjectBreakdown[]> =>
      ipcRenderer.invoke('analytics:getTimeByProject'),
    getDurationStats: (): Promise<DurationStats> =>
      ipcRenderer.invoke('analytics:getDurationStats'),
    getMostUsedPlugins: (limit?: number): Promise<PluginUsage[]> =>
      ipcRenderer.invoke('analytics:getMostUsedPlugins', limit),
    getUnusedPlugins: (monthsAgo?: number): Promise<PluginWithLastUsed[]> =>
      ipcRenderer.invoke('analytics:getUnusedPlugins', monthsAgo),
    getVendorStats: (): Promise<VendorStats[]> => ipcRenderer.invoke('analytics:getVendorStats')
  },

  // CSV Export/Import
  csv: {
    exportPlugins: (): Promise<{ success: boolean; filePath?: string; canceled?: boolean }> =>
      ipcRenderer.invoke('csv:exportPlugins'),
    importPlugins: (options?: {
      skipExisting?: boolean
    }): Promise<{
      success: boolean
      imported: number
      skipped: number
      errors: Array<{ id: string; error: string }>
      total: number
      canceled?: boolean
    }> => ipcRenderer.invoke('csv:importPlugins', options)
  }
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
  // @ts-expect-error - window.electron is defined in electron.d.ts for non-isolated contexts
  window.electron = electronAPI
  // @ts-expect-error - window.api is defined in electron.d.ts for non-isolated contexts
  window.api = api
}
