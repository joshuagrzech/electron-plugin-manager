# Phase 1: Maintenance Mode Completion - Research

**Researched:** 2026-01-18
**Domain:** Electron IPC, File System Operations, Database Queries, UI Component Integration
**Confidence:** HIGH

## Summary

Phase 1 replaces placeholder values in MaintenanceView.tsx with real installation health data. The existing infrastructure is already in place: DatabaseManager provides plugin data, YabridgeService handles yabridge operations, and the preload API exposes necessary IPC handlers. The primary work involves creating new IPC handlers for maintenance-specific metrics (disk usage, broken paths) and updating the MaintenanceView component to consume real data instead of hardcoded placeholders.

The current MaintenanceView displays four placeholder metrics (Total Plugins shows real count, but Updates Ready, System Health, and Issues Found are hardcoded). The component needs refactoring to fetch real data via window.api calls and display actual installation health indicators.

**Primary recommendation:** Create a new MaintenanceService in the main process to encapsulate health metric calculations (disk usage, broken path detection), expose these via IPC handlers, and update MaintenanceView to use Zustand store pattern for state management consistent with existing code conventions.

## Standard Stack

The established libraries/tools for this domain:

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| better-sqlite3 | 12.6.0 | SQLite database access | Already integrated, provides synchronous plugin/preset queries |
| Node.js fs.promises | Built-in | File system operations | Standard async file operations, stat() for disk usage |
| Electron IPC | 39.2.6 | Main-renderer communication | Already established pattern via ipcMain.handle/ipcRenderer.invoke |
| Zustand | 5.0.10 | Client-side state management | Existing pattern for stores (usePluginStore, useYabridgeStore) |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| Radix UI | Various | Headless UI primitives | Already used throughout app for accessible components |
| Lucide React | 0.562.0 | Icons | Existing icon library, StatusCard already uses it |
| Tailwind CSS | 3.4.19 | Styling | App-wide styling system, MaintenanceView uses it |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| fs.promises.stat | fs-extra package | fs.promises is built-in, sufficient for stat operations |
| New maintenance store | Extend usePluginStore | Separation of concerns: maintenance metrics are distinct from plugin CRUD |
| Custom disk usage library | Manual fs.stat aggregation | No external dependency needed, simple aggregation suffices |

**Installation:**
No new packages needed - all required libraries already installed.

## Architecture Patterns

### Recommended Project Structure
```
src/
├── main/
│   ├── services/
│   │   └── MaintenanceService.ts    # NEW: Health metric calculations
│   └── index.ts                      # Add IPC handlers for maintenance metrics
├── renderer/src/
│   ├── components/
│   │   └── MaintenanceView.tsx       # MODIFY: Replace placeholders with real data
│   └── store/
│       └── useMaintenanceStore.ts    # NEW: Maintenance state management
└── preload/
    └── index.ts                       # ADD: maintenance IPC methods to api object
```

### Pattern 1: Service-Based Health Metrics
**What:** Create MaintenanceService class in main process to encapsulate health calculations
**When to use:** For operations requiring file system access and database queries
**Example:**
```typescript
// src/main/services/MaintenanceService.ts
import { promises as fs } from 'fs'
import path from 'path'
import { DatabaseManager } from '../db/DatabaseManager'

export class MaintenanceService {
  constructor(private db: DatabaseManager) {}

  async calculateDiskUsage(): Promise<number> {
    const plugins = this.db.getAllPlugins()
    let totalBytes = 0

    for (const plugin of plugins) {
      try {
        const stats = await fs.stat(plugin.path)
        totalBytes += stats.size
      } catch (error) {
        console.error(`Failed to stat plugin ${plugin.path}:`, error)
      }
    }

    return totalBytes
  }

  async detectBrokenPaths(): Promise<{ count: number; plugins: Array<{ id: string; name: string; path: string }> }> {
    const plugins = this.db.getAllPlugins()
    const broken = []

    for (const plugin of plugins) {
      try {
        await fs.access(plugin.path)
      } catch {
        broken.push({ id: plugin.id, name: plugin.name, path: plugin.path })
      }
    }

    return { count: broken.length, plugins: broken }
  }
}
```

### Pattern 2: Zustand Store for Maintenance State
**What:** Create dedicated store following existing usePluginStore/useYabridgeStore pattern
**When to use:** For managing maintenance metrics and actions in renderer
**Example:**
```typescript
// src/renderer/src/store/useMaintenanceStore.ts
import { create } from 'zustand'

interface MaintenanceState {
  diskUsage: number
  brokenPaths: { count: number; plugins: Array<{ id: string; name: string; path: string }> }
  isLoading: boolean

  loadMetrics: () => Promise<void>
  triggerRescan: () => Promise<void>
}

export const useMaintenanceStore = create<MaintenanceState>((set, get) => ({
  diskUsage: 0,
  brokenPaths: { count: 0, plugins: [] },
  isLoading: false,

  loadMetrics: async () => {
    set({ isLoading: true })
    try {
      const diskUsage = await window.api.getMaintenanceDiskUsage()
      const brokenPaths = await window.api.getMaintenanceBrokenPaths()
      set({ diskUsage, brokenPaths, isLoading: false })
    } catch (error) {
      console.error('Failed to load maintenance metrics:', error)
      set({ isLoading: false })
    }
  },

  triggerRescan: async () => {
    // Delegate to existing usePluginStore.startScan()
    const { startScan } = usePluginStore.getState()
    await startScan()
    await get().loadMetrics()
  }
}))
```

### Pattern 3: IPC Handler Registration
**What:** Register maintenance IPC handlers in src/main/index.ts following existing pattern
**When to use:** For exposing main process functionality to renderer
**Example:**
```typescript
// src/main/index.ts (in app.whenReady())
const maintenanceService = new MaintenanceService(dbManager)

ipcMain.handle('maintenance:disk-usage', () => maintenanceService.calculateDiskUsage())
ipcMain.handle('maintenance:broken-paths', () => maintenanceService.detectBrokenPaths())
```

### Pattern 4: MaintenanceView Integration
**What:** Update MaintenanceView to use useMaintenanceStore and useYabridgeStore
**When to use:** For displaying real data instead of placeholders
**Example:**
```typescript
// src/renderer/src/components/MaintenanceView.tsx
import { useMaintenanceStore } from '../store/useMaintenanceStore'
import { useYabridgeStore } from '../store/useYabridgeStore'
import { usePluginStore } from '../store/usePluginStore'

export const MaintenanceView: React.FC = () => {
  const { plugins, startScan, isScanning } = usePluginStore()
  const { diskUsage, brokenPaths, loadMetrics } = useMaintenanceStore()
  const { sync: yabridgeSync, isSyncing, getStatus } = useYabridgeStore()

  useEffect(() => {
    loadMetrics()
    getStatus()
  }, [loadMetrics, getStatus])

  const stats = [
    {
      label: 'Total Plugins',
      metric: plugins.length,
      icon: Plug,
      color: 'cyan' as const,
      subLabel: 'Indexed in database'
    },
    {
      label: 'Disk Usage',
      metric: formatBytes(diskUsage),
      icon: Database,
      color: 'emerald' as const,
      subLabel: 'Total plugin size'
    },
    {
      label: 'Issues Found',
      metric: brokenPaths.count,
      icon: AlertCircle,
      color: brokenPaths.count > 0 ? 'rose' : 'emerald',
      subLabel: brokenPaths.count > 0 ? 'Broken paths detected' : 'All paths valid'
    }
  ]
  // ... rest of component
}
```

### Anti-Patterns to Avoid
- **Synchronous fs operations in main process:** Use fs.promises.stat() not fs.statSync() to avoid blocking IPC
- **Polling for metrics:** Load metrics on mount and after mutations, don't poll continuously
- **Inline IPC handlers:** Keep health calculation logic in MaintenanceService, not in IPC handler callbacks
- **Missing error handling:** Broken paths are expected - catch fs.access errors and continue scanning

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Format bytes to human-readable | Custom formatter | Utility function in useMaintenanceStore or utils | Simple conversion (KB/MB/GB), one function suffices |
| Check file exists | Custom file checker | fs.promises.access() | Built-in, handles permissions and missing files |
| Aggregate plugin sizes | Complex parallel processing | Sequential fs.stat() with try-catch | Plugin count is manageable (~100s), sequential is fine |
| Yabridge sync status | Custom timestamp tracking | YabridgeService.getStatus() already exists | Service already provides version and paths |
| Plugin rescan | New scan logic | usePluginStore.startScan() already exists | Existing IPC handler and service work fine |

**Key insight:** The codebase already has robust patterns for file system operations, database queries, and yabridge integration. Maintenance mode is primarily about aggregating existing data, not building new infrastructure.

## Common Pitfalls

### Pitfall 1: Broken Plugin Paths Crash Health Check
**What goes wrong:** fs.stat() throws for broken paths, causing health check to fail entirely
**Why it happens:** Plugins can be moved/deleted after being scanned into database
**How to avoid:** Wrap each fs.stat() in try-catch, continue processing other plugins
**Warning signs:** MaintenanceView shows loading spinner indefinitely, console shows unhandled promise rejection

### Pitfall 2: Disk Usage Calculation Blocks Main Process
**What goes wrong:** Synchronous fs.statSync() on hundreds of plugins freezes UI
**Why it happens:** Main process is single-threaded, blocking operations stall IPC
**How to avoid:** Use fs.promises.stat() with async/await, process sequentially or in batches
**Warning signs:** Application becomes unresponsive during metric calculation, renderer hangs

### Pitfall 3: Missing fs.access() Permission Handling
**What goes wrong:** fs.access() throws for permission-denied files, not just missing files
**Why it happens:** fs.access() checks file accessibility, not just existence
**How to avoid:** Catch all errors from fs.access() as "broken paths" - user can't access it either way
**Warning signs:** Error logs show EACCES instead of ENOENT, broken path count seems inflated

### Pitfall 4: Yabridge Status Not Refreshed After Sync
**What goes wrong:** User triggers sync, but UI still shows old status
**Why it happens:** useYabridgeStore.sync() updates syncOutput but not version/paths
**How to avoid:** Call getStatus() after sync completes to refresh yabridge metadata
**Warning signs:** Last sync timestamp doesn't update, path list remains stale

### Pitfall 5: Inconsistent State Between Stores
**What goes wrong:** usePluginStore.plugins.length differs from maintenance metrics
**Why it happens:** Plugin rescan updates usePluginStore but doesn't refresh maintenance metrics
**How to avoid:** Call useMaintenanceStore.loadMetrics() after plugin mutations (scan, delete)
**Warning signs:** Metric counts don't match after rescan, broken paths list includes valid plugins

### Pitfall 6: Component Re-renders on Every Metric Update
**What goes wrong:** Frequent re-renders cause performance issues
**Why it happens:** Not memoizing stats array in MaintenanceView
**How to avoid:** Use useMemo for stats array, only recompute when dependencies change
**Warning signs:** React DevTools shows excessive renders, UI feels sluggish

## Code Examples

Verified patterns from existing codebase:

### File System Stat Operation (from PluginScanner pattern)
```typescript
// Pattern: Async file stat with error handling
// Use for: Calculating disk usage per plugin
import { promises as fs } from 'fs'

async function getPluginSize(pluginPath: string): Promise<number> {
  try {
    const stats = await fs.stat(pluginPath)
    return stats.size // Returns bytes
  } catch (error) {
    console.error(`Failed to stat plugin ${pluginPath}:`, error)
    return 0 // Return 0 for inaccessible files
  }
}
```

### Broken Path Detection
```typescript
// Pattern: fs.access() to check file accessibility
// Use for: Detecting broken plugin paths
import { promises as fs } from 'fs'

async function isPathAccessible(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath)
    return true
  } catch {
    return false // File doesn't exist or no permission
  }
}
```

### IPC Handler Pattern (from existing src/main/index.ts)
```typescript
// Pattern: Simple IPC handler with service delegation
// Use for: Exposing maintenance metrics
ipcMain.handle('maintenance:disk-usage', async () => {
  return maintenanceService.calculateDiskUsage()
})

ipcMain.handle('maintenance:broken-paths', async () => {
  return maintenanceService.detectBrokenPaths()
})
```

### Preload API Pattern (from src/preload/index.ts)
```typescript
// Pattern: Typed IPC wrapper in preload
// Use for: Adding maintenance methods to window.api
const api = {
  // ... existing methods
  getMaintenanceDiskUsage: (): Promise<number> =>
    ipcRenderer.invoke('maintenance:disk-usage'),
  getMaintenanceBrokenPaths: (): Promise<{ count: number; plugins: Array<{ id: string; name: string; path: string }> }> =>
    ipcRenderer.invoke('maintenance:broken-paths')
}
```

### Zustand Store Pattern (from useYabridgeStore.ts)
```typescript
// Pattern: Async action with loading state
// Use for: Loading maintenance metrics
import { create } from 'zustand'

interface MaintenanceState {
  diskUsage: number
  isLoading: boolean
  loadMetrics: () => Promise<void>
}

export const useMaintenanceStore = create<MaintenanceState>((set) => ({
  diskUsage: 0,
  isLoading: false,

  loadMetrics: async () => {
    set({ isLoading: true })
    try {
      const diskUsage = await window.api.getMaintenanceDiskUsage()
      set({ diskUsage, isLoading: false })
    } catch (error) {
      console.error('Failed to load metrics:', error)
      set({ isLoading: false })
    }
  }
}))
```

### Byte Formatting Utility
```typescript
// Pattern: Human-readable byte formatting
// Use for: Displaying disk usage in MaintenanceView
function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`
}
```

### Component Effect Pattern (from existing components)
```typescript
// Pattern: Load data on mount
// Use for: Fetching maintenance metrics when view opens
import { useEffect } from 'react'

export const MaintenanceView: React.FC = () => {
  const { loadMetrics } = useMaintenanceStore()
  const { getStatus } = useYabridgeStore()

  useEffect(() => {
    loadMetrics()
    getStatus()
  }, [loadMetrics, getStatus])

  // ... rest of component
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Hardcoded placeholder values | Real database queries + file system stats | This phase | Maintenance mode becomes functional |
| No broken path detection | fs.access() validation | This phase | Users can identify installation issues |
| Manual yabridge sync via terminal | GUI yabridge sync in Maintenance mode | Already exists | Need to expose in MaintenanceView |
| No disk usage visibility | Aggregate plugin file sizes | This phase | Users can see storage impact |

**Deprecated/outdated:**
- Placeholder stats in MaintenanceView.tsx: Will be replaced with real data
- "Updates Ready" section: Not implementing plugin update checking (out of scope for v1)

## Current State Analysis

### MaintenanceView.tsx Status
**What's placeholder:**
- Line 21-23: "Updates Ready" metric (hardcoded "3")
- Line 26-30: "System Health" metric (hardcoded "98%")
- Line 34-38: "Issues Found" metric (hardcoded "2" with "Broken symlinks detected")
- Line 62-100: "Pending Updates" section (entire section is mock data)
- Line 126-127: "Last Backup" (hardcoded "2h ago")
- Line 130-131: "DB Size" (hardcoded "12.4 MB")

**What's real:**
- Line 14: `plugins.length` - Already uses real plugin count from usePluginStore
- Line 8: `const { plugins } = usePluginStore()` - Active data connection

**What needs adding:**
- Disk usage metric (replace "System Health" or add new card)
- Broken paths detection (replace "Issues Found")
- Yabridge sync status display
- Yabridge sync action button
- Plugin rescan action button
- Remove "Updates Ready" section (out of scope)
- Remove "Database Health" mock section or replace with real DB stats

### Available Database Queries
From DatabaseManager.ts:
- `getAllPlugins()`: Returns all plugins with paths (line 245-287)
- `getPluginById(id)`: Returns single plugin with path (line 289-329)
- No existing query for disk usage - needs fs.stat aggregation
- No existing query for broken paths - needs fs.access validation

### Available Yabridge Operations
From YabridgeService.ts:
- `checkInstallation()`: Returns boolean (line 5-11)
- `getStatus()`: Returns { version, paths } (line 14-22)
- `sync()`: Returns { stdout, stderr } (line 59-61)
- From useYabridgeStore.ts: Store already manages yabridge state (line 1-59)

### Available UI Components
- StatusCard: Accepts metric, label, icon, color (src/renderer/src/components/StatusCard.tsx)
- Button: Radix-based button with variants (src/renderer/src/components/ui/button.tsx)
- ScrollArea: For scrollable lists (already imported in MaintenanceView)
- Icons from lucide-react: Already imported (Plug, Zap, AlertCircle, RefreshCw, Database)

## Implementation Approach Recommendations

### Phase 1.1: Backend Infrastructure
1. Create `src/main/services/MaintenanceService.ts`
2. Implement `calculateDiskUsage()` method using fs.promises.stat
3. Implement `detectBrokenPaths()` method using fs.promises.access
4. Add IPC handlers in `src/main/index.ts`
5. Add preload API methods in `src/preload/index.ts`

### Phase 1.2: State Management
1. Create `src/renderer/src/store/useMaintenanceStore.ts`
2. Implement `loadMetrics()` action
3. Add state for diskUsage and brokenPaths
4. Add `triggerRescan()` action that delegates to usePluginStore

### Phase 1.3: UI Updates
1. Update MaintenanceView.tsx to import useMaintenanceStore
2. Replace placeholder stats with real data
3. Add useEffect to load metrics on mount
4. Add action buttons for yabridge sync and plugin rescan
5. Display broken paths list in expandable section
6. Remove mock "Updates Ready" and "Database Health" sections

### Phase 1.4: Integration
1. Test yabridge sync button calls useYabridgeStore.sync()
2. Test rescan button calls usePluginStore.startScan()
3. Verify metrics refresh after mutations
4. Test broken path detection with intentionally broken symlinks
5. Verify disk usage calculation accuracy

## Open Questions

1. **Should we display yabridge last sync timestamp?**
   - What we know: YabridgeService.getStatus() returns version and paths, but not last sync time
   - What's unclear: Where to store last sync timestamp (database? localStorage?)
   - Recommendation: Store in localStorage when sync completes, display in MaintenanceView

2. **Should broken paths list be paginated?**
   - What we know: Could have dozens of broken paths in large installations
   - What's unclear: UX for displaying large lists in maintenance mode
   - Recommendation: Use ScrollArea (already imported), show all broken paths in scrollable list

3. **Should disk usage include preset files?**
   - What we know: Presets are stored separately from plugins
   - What's unclear: Whether "plugin disk usage" should include associated preset files
   - Recommendation: Phase 1 only calculates plugin file sizes, presets could be separate metric later

4. **What is "System Health" percentage based on?**
   - What we know: Current placeholder shows "98%" for "All paths responding"
   - What's unclear: Formula for calculating health percentage
   - Recommendation: Replace with disk usage metric instead, avoid arbitrary percentage

## Sources

### Primary (HIGH confidence)
- Codebase analysis: src/main/db/DatabaseManager.ts, src/main/services/YabridgeService.ts, src/renderer/src/components/MaintenanceView.tsx
- Existing patterns: src/renderer/src/store/usePluginStore.ts, src/renderer/src/store/useYabridgeStore.ts
- IPC implementation: src/main/index.ts, src/preload/index.ts

### Secondary (MEDIUM confidence)
- [Node.js file stats documentation](https://nodejs.org/en/learn/manipulating-files/nodejs-file-stats) - fs.stat() API
- [Electron Performance Guide](https://www.electronjs.org/docs/latest/tutorial/performance) - IPC best practices
- [Node.js check file exists](https://futurestud.io/tutorials/node-js-check-if-a-path-is-a-symlink-symbolic-link) - fs.access() for broken paths

### Tertiary (LOW confidence)
- Web search results on disk usage calculation (verified against Node.js docs)

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - All libraries already integrated and in active use
- Architecture: HIGH - Patterns directly derived from existing codebase (usePluginStore, YabridgeService)
- Pitfalls: HIGH - Based on known Electron/Node.js file system behaviors and existing error handling patterns
- Code examples: HIGH - All examples extracted or adapted from existing codebase files

**Research date:** 2026-01-18
**Valid until:** ~60 days (stable technologies, brownfield project with established patterns)
