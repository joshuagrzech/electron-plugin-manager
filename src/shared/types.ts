export type PluginFormat = 'VST2' | 'VST3' | 'AU' | 'CLAP'

export interface Tag {
  id: number
  name: string
}

export interface YabridgeStatus {
  version: string
  paths: string[]
}

export interface Plugin {
  id: string
  name: string
  path: string
  format: PluginFormat
  manufacturer?: string
  version?: string
  category?: string
  scanned_at?: string
  rating?: number
  logo?: string
  notes?: string
  description?: string
  how_to?: string
  best_practices?: string
  is_favorite?: boolean
  is_bridged?: boolean
  factory_preset_path?: string
  user_preset_paths?: string[]
  tags?: string[]
}

export interface Preset {
  id: string
  name: string
  plugin_id: string
  path: string
  folder_path?: string
  content?: string
  category?: string
  rating?: number
  notes?: string
  is_favorite?: boolean
  author?: string
  version?: string
  created_at?: string
  tags?: string[]
}

export type SessionType =
  | 'recording'
  | 'arrangement'
  | 'sound-design'
  | 'mixing'
  | 'mastering'
  | 'creative'
  | 'practice'

export interface Project {
  id: string
  name: string
  description: string | null
  color: string // Hex color code
  created_at: string
  updated_at: string
  is_archived: number // 0 = active, 1 = archived
}

export interface Session {
  id: string
  name: string
  project_name: string | null // DEPRECATED: Use project_id instead
  project_id: string | null
  description: string | null
  date: string // ISO 8601 format
  session_type: SessionType | null
  started_at: string | null
  ended_at: string | null
  duration_seconds: number | null
  created_at: string
  updated_at: string
  is_active: number // 0 = completed, 1 = currently tracking
  tags?: string[] // Added via JOIN in queries
}

export interface SessionPlugin {
  id: string
  session_id: string
  plugin_id: string
  added_at: string
  notes: string | null
}

export interface SessionWithPlugins extends Session {
  plugins: Plugin[]
}

export interface ProjectWithStats extends Project {
  session_count: number
  total_duration_seconds: number
  last_session_date: string | null
}

export interface SessionTypeStats {
  session_type: SessionType
  count: number
  total_seconds: number
  avg_seconds: number
}

// Analytics Types
export interface AnalyticsSummary {
  thisWeek: { sessionCount: number; totalDuration: number }
  thisMonth: { sessionCount: number; totalDuration: number }
  allTime: { sessionCount: number; totalDuration: number }
}

export interface SessionTypeBreakdown {
  sessionType: SessionType
  sessionCount: number
  totalDuration: number
}

export interface ProjectBreakdown {
  projectId: string | null
  projectName: string
  projectColor: string
  sessionCount: number
  totalDuration: number
}

export interface DurationStats {
  averageDuration: number
  minDuration: number
  maxDuration: number
  totalSessions: number
}

export interface PluginUsage {
  pluginId: string
  pluginName: string
  usageCount: number
  totalSessionDuration: number
}

export interface VendorStats {
  vendor: string
  pluginCount: number
  sessionCount: number
  lastUsed: string | null
}

export interface PluginWithLastUsed extends Plugin {
  lastUsedDate: string | null
  monthsSinceUse: number | null
}
