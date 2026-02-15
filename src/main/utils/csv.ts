import { Plugin } from '../../shared/types'

export interface CSVPlugin {
  id: string
  name: string
  path: string
  format: string
  manufacturer?: string
  version?: string
  category?: string
  rating?: number
  notes?: string
  is_favorite: boolean
  is_bridged: boolean
  factory_preset_path?: string
  user_preset_paths?: string
  tags?: string
  description?: string
  how_to?: string
  best_practices?: string
  scanned_at?: string
}

const HEADERS: (keyof CSVPlugin)[] = [
  'id',
  'name',
  'path',
  'format',
  'manufacturer',
  'version',
  'category',
  'rating',
  'notes',
  'is_favorite',
  'is_bridged',
  'factory_preset_path',
  'user_preset_paths',
  'tags',
  'description',
  'how_to',
  'best_practices',
  'scanned_at'
]

function escapeCSV(value: string | number | boolean | undefined | null): string {
  if (value === null || value === undefined) {
    return ''
  }

  const str = String(value)

  // If the field contains comma, newline, or double quote, wrap in quotes and escape quotes
  if (str.includes(',') || str.includes('\n') || str.includes('"')) {
    return `"${str.replace(/"/g, '""')}"`
  }

  return str
}

function unescapeCSV(value: string): string {
  if (value.startsWith('"') && value.endsWith('"')) {
    return value.slice(1, -1).replace(/""/g, '"')
  }
  return value
}

export function convertPluginToCSV(plugin: Plugin): CSVPlugin {
  return {
    id: plugin.id,
    name: plugin.name,
    path: plugin.path,
    format: plugin.format,
    manufacturer: plugin.manufacturer,
    version: plugin.version,
    category: plugin.category,
    rating: plugin.rating,
    notes: plugin.notes,
    is_favorite: plugin.is_favorite || false,
    is_bridged: plugin.is_bridged || false,
    factory_preset_path: plugin.factory_preset_path,
    user_preset_paths: plugin.user_preset_paths?.join(';'),
    tags: plugin.tags?.join(';'),
    description: plugin.description,
    how_to: plugin.how_to,
    best_practices: plugin.best_practices,
    scanned_at: plugin.scanned_at
  }
}

export function convertCSVToPlugin(csvPlugin: CSVPlugin): Plugin {
  return {
    id: csvPlugin.id,
    name: csvPlugin.name,
    path: csvPlugin.path,
    format: csvPlugin.format as any,
    manufacturer: csvPlugin.manufacturer,
    version: csvPlugin.version,
    category: csvPlugin.category,
    rating: csvPlugin.rating,
    notes: csvPlugin.notes,
    is_favorite: csvPlugin.is_favorite,
    is_bridged: csvPlugin.is_bridged,
    factory_preset_path: csvPlugin.factory_preset_path,
    user_preset_paths: csvPlugin.user_preset_paths
      ? csvPlugin.user_preset_paths.split(';').filter((p) => p)
      : undefined,
    tags: csvPlugin.tags ? csvPlugin.tags.split(';').filter((t) => t) : undefined,
    description: csvPlugin.description,
    how_to: csvPlugin.how_to,
    best_practices: csvPlugin.best_practices,
    scanned_at: csvPlugin.scanned_at
  }
}

export function exportPluginsToCSV(plugins: Plugin[]): string {
  const csvPlugins = plugins.map(convertPluginToCSV)

  // Header row
  const headerRow = HEADERS.map((h) => escapeCSV(h)).join(',')

  // Data rows
  const dataRows = csvPlugins.map((plugin) => {
    return HEADERS.map((header) => escapeCSV(plugin[header])).join(',')
  })

  return [headerRow, ...dataRows].join('\n')
}

export interface ImportResult {
  success: number
  failed: number
  errors: Array<{ row: number; error: string }>
}

export function parseCSV(content: string): CSVPlugin[] {
  const lines = content.trim().split('\n')
  if (lines.length < 2) {
    throw new Error('CSV file must contain header and at least one data row')
  }

  const headerLine = lines[0]
  const headers = parseCSVLine(headerLine)

  if (headers.length === 0) {
    throw new Error('CSV file is empty')
  }

  const plugins: CSVPlugin[] = []
  const errors: Array<{ row: number; error: string }> = []

  for (let i = 1; i < lines.length; i++) {
    try {
      const line = lines[i]
      if (!line.trim()) {
        continue // Skip empty lines
      }

      const values = parseCSVLine(line)

      if (values.length !== headers.length) {
        errors.push({
          row: i + 1,
          error: `Expected ${headers.length} columns, got ${values.length}`
        })
        continue
      }

      const plugin: Record<string, any> = {}
      for (let j = 0; j < headers.length; j++) {
        const header = headers[j]
        const value = values[j]

        if (header === 'rating') {
          plugin[header] = value ? parseInt(value, 10) : undefined
        } else if (header === 'is_favorite' || header === 'is_bridged') {
          plugin[header] = value.toLowerCase() === 'true'
        } else {
          plugin[header] = value
        }
      }

      const csvPlugin = plugin as CSVPlugin

      // Validate required fields
      if (!csvPlugin.id || !csvPlugin.name || !csvPlugin.path || !csvPlugin.format) {
        errors.push({
          row: i + 1,
          error: 'Missing required fields: id, name, path, or format'
        })
        continue
      }

      plugins.push(csvPlugin)
    } catch (error) {
      errors.push({
        row: i + 1,
        error: error instanceof Error ? error.message : 'Unknown error'
      })
    }
  }

  if (errors.length > 0) {
    console.warn(`CSV import had ${errors.length} errors:`, errors)
  }

  return plugins
}

function parseCSVLine(line: string): string[] {
  const values: string[] = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    const nextChar = line[i + 1]

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        // Escaped quote
        current += '"'
        i++ // Skip next quote
      } else {
        // Toggle quote state
        inQuotes = !inQuotes
      }
    } else if (char === ',' && !inQuotes) {
      // End of field
      values.push(current)
      current = ''
    } else {
      current += char
    }
  }

  // Add last field
  values.push(current)

  return values.map(unescapeCSV)
}
