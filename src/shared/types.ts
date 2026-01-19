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
