import { promises as fs } from 'fs'
import { DatabaseManager } from '../db/DatabaseManager'

export class MaintenanceService {
  private db: DatabaseManager

  constructor(dbManager: DatabaseManager) {
    this.db = dbManager
  }

  async calculateDiskUsage(): Promise<number> {
    const plugins = this.db.getAllPlugins()
    let totalBytes = 0

    for (const plugin of plugins) {
      try {
        const stats = await fs.stat(plugin.path)
        totalBytes += stats.size
      } catch (error) {
        console.error(`Failed to stat plugin ${plugin.path}:`, error)
        // Continue processing other plugins
      }
    }

    return totalBytes
  }

  async detectBrokenPaths(): Promise<{
    count: number
    plugins: Array<{ id: string; name: string; path: string }>
  }> {
    const plugins = this.db.getAllPlugins()
    const brokenPlugins: Array<{ id: string; name: string; path: string }> = []

    for (const plugin of plugins) {
      try {
        await fs.access(plugin.path)
      } catch {
        // Path is broken (ENOENT or EACCES)
        brokenPlugins.push({
          id: plugin.id,
          name: plugin.name,
          path: plugin.path
        })
      }
    }

    return {
      count: brokenPlugins.length,
      plugins: brokenPlugins
    }
  }
}
