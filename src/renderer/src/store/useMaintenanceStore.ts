import { create } from 'zustand'

interface MaintenanceState {
  diskUsage: number
  brokenPaths: { count: number; plugins: Array<{ id: string; name: string; path: string }> }
  lastSyncTimestamp: string | null
  isLoading: boolean

  loadMetrics: () => Promise<void>
  formatBytes: (bytes: number) => string
  formatTimestamp: (timestamp: string | null) => string
}

export const useMaintenanceStore = create<MaintenanceState>((set) => ({
  diskUsage: 0,
  brokenPaths: { count: 0, plugins: [] },
  lastSyncTimestamp: null,
  isLoading: false,

  loadMetrics: async () => {
    set({ isLoading: true })
    try {
      const [diskUsage, brokenPaths, lastSyncTimestamp] = await Promise.all([
        window.api.getMaintenanceDiskUsage(),
        window.api.getMaintenanceBrokenPaths(),
        window.api.yabridgeGetLastSync()
      ])

      set({ diskUsage, brokenPaths, lastSyncTimestamp })
    } catch (error) {
      console.error('Failed to load maintenance metrics:', error)
    } finally {
      set({ isLoading: false })
    }
  },

  formatBytes: (bytes: number): string => {
    if (bytes === 0) return '0 B'

    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))

    return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`
  },

  formatTimestamp: (timestamp: string | null): string => {
    if (timestamp === null) return 'Never'

    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffSeconds = Math.floor(diffMs / 1000)
    const diffMinutes = Math.floor(diffSeconds / 60)
    const diffHours = Math.floor(diffMinutes / 60)
    const diffDays = Math.floor(diffHours / 24)

    if (diffSeconds < 60) return 'Just now'
    if (diffMinutes < 60) return `${diffMinutes} minute${diffMinutes !== 1 ? 's' : ''} ago`
    if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`
    if (diffDays < 7) return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`

    // Format as "Jan 15, 2026"
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }
}))
