import { ElectronAPI } from '@electron-toolkit/preload'
import {
  Plugin,
  YabridgeStatus,
  Preset,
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

  searchPlugins(query: string, limit?: number): Promise<Plugin[]>
  updatePluginKnowledgeBase(
    id: string,
    updates: {
      description?: string
      how_to?: string
      best_practices?: string
    }
  ): Promise<void>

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
  searchPresets: (
    textQuery: string | null,
    tagFilters: string[],
    limit?: number
  ) => Promise<Preset[]>
  getPresetPaths: (pluginId: string) => Promise<{ path: string; type: string }[]>
  addPresetPath: (pluginId: string, path: string, type: 'factory' | 'user') => Promise<void>
  removePresetPath: (pluginId: string, path: string) => Promise<void>
  selectFolder: () => Promise<string | null>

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

  sessions: {
    getAll: (limit?: number) => Promise<Session[]>
    getById: (sessionId: string) => Promise<SessionWithPlugins | null>
    create: (
      name: string,
      projectName?: string,
      date?: string,
      description?: string
    ) => Promise<Session>
    update: (id: string, updates: Partial<Session>) => Promise<void>
    delete: (sessionId: string) => Promise<void>
    addPlugin: (sessionId: string, pluginId: string, notes?: string) => Promise<void>
    removePlugin: (sessionId: string, pluginId: string) => Promise<void>
    startSession: (
      name: string,
      sessionType?: SessionType,
      projectId?: string,
      description?: string
    ) => Promise<Session>
    stopSession: (sessionId: string) => Promise<Session | null>
    getActive: () => Promise<Session | null>
    getByType: (sessionType: SessionType) => Promise<Session[]>
    getTypeStats: () => Promise<SessionTypeStats[]>
    addTag: (sessionId: string, tagName: string) => Promise<void>
    removeTag: (sessionId: string, tagName: string) => Promise<void>
    getTags: (sessionId: string) => Promise<string[]>
    getAllTags: () => Promise<string[]>
  }

  projects: {
    getAll: (includeArchived?: boolean) => Promise<Project[]>
    getAllWithStats: (includeArchived?: boolean) => Promise<ProjectWithStats[]>
    getById: (projectId: string) => Promise<ProjectWithStats | null>
    create: (name: string, description?: string, color?: string) => Promise<Project>
    update: (id: string, updates: Partial<Project>) => Promise<void>
    delete: (projectId: string) => Promise<void>
    archive: (projectId: string) => Promise<void>
    unarchive: (projectId: string) => Promise<void>
    getSessions: (projectId: string) => Promise<Session[]>
  }

  analytics: {
    getSummary: () => Promise<AnalyticsSummary>
    getTimeByType: () => Promise<SessionTypeBreakdown[]>
    getTimeByProject: () => Promise<ProjectBreakdown[]>
    getDurationStats: () => Promise<DurationStats>
    getMostUsedPlugins: (limit?: number) => Promise<PluginUsage[]>
    getUnusedPlugins: (monthsAgo?: number) => Promise<PluginWithLastUsed[]>
    getVendorStats: () => Promise<VendorStats[]>
  }

  csv: {
    exportPlugins: () => Promise<{ success: boolean; filePath?: string; canceled?: boolean }>
    importPlugins: (options?: { skipExisting?: boolean }) => Promise<{
      success: boolean
      imported: number
      skipped: number
      errors: Array<{ id: string; error: string }>
      total: number
      canceled?: boolean
    }>
  }
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: PluginManagerAPI
  }
}
