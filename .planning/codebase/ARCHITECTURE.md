# Architecture

**Analysis Date:** 2026-01-18

## Pattern Overview

**Overall:** Multi-Process Electron Architecture (Main-Renderer Pattern)

**Key Characteristics:**
- Electron application with strict process separation
- IPC-based communication between main and renderer processes
- Preload script provides secure API bridge
- SQLite database as single source of truth
- Zustand for client-side state management
- Service-oriented main process with dependency injection

## Layers

**Main Process:**
- Purpose: Node.js backend, system access, database operations, file system scanning
- Location: `src/main/`
- Contains: Entry point, IPC handlers, service coordination, database management
- Depends on: Node.js APIs, Electron APIs, SQLite database
- Used by: Renderer process via IPC

**Preload Bridge:**
- Purpose: Security boundary between main and renderer processes
- Location: `src/preload/`
- Contains: Context bridge API definitions, type-safe IPC wrappers
- Depends on: Main process IPC handlers, shared types
- Used by: Renderer process (exposed as `window.api`)

**Renderer Process:**
- Purpose: React-based UI, user interaction, local state management
- Location: `src/renderer/src/`
- Contains: React components, Zustand stores, hooks, UI logic
- Depends on: Preload API, React ecosystem (Radix UI, Framer Motion, TailwindCSS)
- Used by: End user

**Shared Types:**
- Purpose: Type definitions shared across process boundaries
- Location: `src/shared/`
- Contains: TypeScript interfaces for Plugin, Preset, Tag, YabridgeStatus
- Depends on: Nothing (pure types)
- Used by: All layers

**Services Layer (Main Process):**
- Purpose: Business logic encapsulation
- Location: `src/main/services/`
- Contains: PluginScanner, LibraryService, PresetParser, PresetService, YabridgeService
- Depends on: DatabaseManager, file system, child processes
- Used by: Main process IPC handlers

**Data Layer:**
- Purpose: Database operations and schema management
- Location: `src/main/db/`
- Contains: DatabaseManager with CRUD operations, migrations
- Depends on: better-sqlite3, shared types
- Used by: Services, main process handlers

## Data Flow

**Plugin Scanning Flow:**

1. User clicks scan button in UI (Renderer)
2. Renderer calls `window.api.selectDirectory()` → preload → IPC → main process `dialog.showOpenDialog`
3. User selects directories, paths returned through IPC chain
4. Renderer calls `window.api.startScan(paths)` → preload → IPC → `scanner:start` handler
5. Main process handler invokes `LibraryService.scanAndPersist()`
6. LibraryService uses PluginScanner to recursively find plugin files
7. For each file, LibraryService creates Plugin entry and calls `DatabaseManager.upsertPlugin()`
8. DatabaseManager persists to SQLite
9. Renderer calls `loadPlugins()` to refresh UI
10. `window.api.getPlugins()` → IPC → DatabaseManager reads from SQLite
11. Data flows back through IPC to Zustand store
12. React components re-render with new data

**Preset Management Flow:**

1. User interacts with preset browser (Renderer)
2. Preset operations (scan/move/duplicate/create) flow through `window.api.presets*` methods
3. IPC handlers in main process coordinate PresetService and PresetParser
4. PresetParser extracts metadata from preset files
5. DatabaseManager persists preset records with plugin associations
6. Renderer refreshes via `usePresetStore.loadPresets()`

**State Management:**
- Server state: SQLite database (authoritative)
- Client state: Zustand stores (cache + UI state)
- No optimistic updates - always refresh from database after mutations
- Stores call preload API, which wraps IPC calls

## Key Abstractions

**DatabaseManager:**
- Purpose: Centralized data access layer
- Examples: `src/main/db/DatabaseManager.ts`
- Pattern: Class-based service with synchronous SQLite operations, migration system for schema evolution

**Service Classes:**
- Purpose: Encapsulate domain logic
- Examples: `src/main/services/PluginScanner.ts`, `src/main/services/LibraryService.ts`, `src/main/services/PresetParser.ts`
- Pattern: Dependency injection via constructor, single responsibility per service

**Zustand Stores:**
- Purpose: Client-side state management with React hooks
- Examples: `src/renderer/src/store/usePluginStore.ts`, `src/renderer/src/store/usePresetStore.ts`, `src/renderer/src/store/useAppStore.ts`
- Pattern: Functional store creation with encapsulated actions, stores expose both state and actions

**Preload API:**
- Purpose: Type-safe bridge between renderer and main
- Examples: `src/preload/index.ts`
- Pattern: Object of async functions wrapping `ipcRenderer.invoke()`, exposed via `contextBridge` to renderer as `window.api`

**React Components:**
- Purpose: UI presentation and user interaction
- Examples: `src/renderer/src/components/PluginGrid.tsx`, `src/renderer/src/components/PresetBrowser.tsx`
- Pattern: Functional components with hooks, Radix UI primitives for accessibility, Framer Motion for animations

## Entry Points

**Main Process Entry:**
- Location: `src/main/index.ts`
- Triggers: Electron app launch
- Responsibilities: Create browser window, initialize services, register IPC handlers, manage app lifecycle

**Renderer Entry:**
- Location: `src/renderer/src/main.tsx`
- Triggers: HTML loaded in browser window
- Responsibilities: Mount React root, render `<App />` in StrictMode

**Preload Script:**
- Location: `src/preload/index.ts`
- Triggers: Before renderer process starts
- Responsibilities: Expose `window.api` and `window.electron` via contextBridge

## Error Handling

**Strategy:** Defensive programming with console logging

**Patterns:**
- Try-catch in async operations (file system, database)
- Errors logged to console (main process uses `console.error`, renderer uses `console.error`)
- IPC handlers may throw errors that propagate back to renderer
- No global error boundary in React (could be added)
- Database errors logged but may crash app if schema operations fail
- File system errors caught and logged, operations continue

## Cross-Cutting Concerns

**Logging:** Console-based logging in both main and renderer processes, no structured logging framework

**Validation:** Minimal validation - relies on TypeScript types, database constraints (UNIQUE, NOT NULL, CHECK), no runtime validation library

**Authentication:** Not applicable - desktop application with local-only data

**IPC Communication:** All cross-process communication goes through registered IPC handlers in `src/main/index.ts`, invoked via preload API from renderer

**Mode Switching:** Application supports multiple UI modes (find-sound, maintenance) controlled by `useAppStore.activeMode`, components conditionally render based on mode

---

*Architecture analysis: 2026-01-18*
