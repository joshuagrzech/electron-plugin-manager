# Architecture

**Analysis Date:** 2026-01-18

## Pattern Overview

**Overall:** Electron Multi-Process Architecture with Service Layer

**Key Characteristics:**
- Standard Electron main/preload/renderer process separation
- Service-oriented backend with dependency injection
- Zustand-based state management in renderer
- SQLite database for persistence via better-sqlite3
- IPC-based communication between processes

## Layers

**Main Process (Backend):**
- Purpose: Application lifecycle, native APIs, database access, business logic
- Location: `src/main/`
- Contains: Entry point, IPC handlers, services, database manager
- Depends on: Electron APIs, better-sqlite3, Node.js fs/path/child_process
- Used by: Preload layer (via IPC)

**Preload Layer (Bridge):**
- Purpose: Secure bridge exposing main process APIs to renderer
- Location: `src/preload/`
- Contains: Context bridge API definitions, IPC invocations
- Depends on: Electron contextBridge, ipcRenderer
- Used by: Renderer process via `window.api`

**Renderer Process (Frontend):**
- Purpose: User interface, React components, client-side state
- Location: `src/renderer/src/`
- Contains: React components, Zustand stores, CSS/assets
- Depends on: React, Zustand, Tailwind CSS
- Used by: End user interaction

**Shared Types:**
- Purpose: TypeScript interfaces shared between processes
- Location: `src/shared/`
- Contains: Type definitions for Plugin, Preset, Tag, YabridgeStatus
- Depends on: Nothing (pure types)
- Used by: All layers

**Services (Main Process):**
- Purpose: Encapsulate business logic and external integrations
- Location: `src/main/services/`
- Contains: PluginScanner, LibraryService, PresetService, PresetParser, YabridgeService
- Depends on: DatabaseManager, Node.js APIs
- Used by: IPC handlers in `src/main/index.ts`

**Database Layer:**
- Purpose: SQLite persistence and schema management
- Location: `src/main/db/`
- Contains: DatabaseManager class with schema migrations
- Depends on: better-sqlite3
- Used by: Services, IPC handlers

## Data Flow

**Plugin Scan Flow:**

1. User clicks "Scan Plugins" in `App.tsx`
2. `usePluginStore.selectAndScan()` calls `window.api.selectDirectory()`
3. Main process `dialog.showOpenDialog()` returns selected paths
4. Store calls `window.api.startScan(directories)`
5. IPC handler invokes `LibraryService.scanAndPersist()`
6. `PluginScanner` recursively finds plugin files (.dll, .vst, .vst3, .component)
7. `LibraryService` creates Plugin entries and calls `DatabaseManager.upsertPlugin()`
8. Store refreshes via `window.api.getPlugins()`

**Preset Management Flow:**

1. User configures preset paths in DetailDrawer
2. "Scan All Presets" triggers `presets:scan-all` IPC handler
3. `PresetService.scanDirectory()` finds preset files in configured paths
4. `PresetParser` extracts metadata from JSON/XML preset files
5. `DatabaseManager.upsertPreset()` persists with plugin associations
6. `usePresetStore` refreshes preset list

**State Management:**
- Renderer state managed via Zustand stores
- `usePluginStore`: plugins, filters, tags, categories, UI state
- `usePresetStore`: presets, scanning state, search
- `useYabridgeStore`: yabridge installation status, paths, sync state
- Optimistic updates with backend persistence via IPC

## Key Abstractions

**Plugin:**
- Purpose: Represents an audio plugin (VST2/VST3/AU/CLAP)
- Examples: `src/shared/types.ts` (interface), `src/main/db/DatabaseManager.ts` (persistence)
- Pattern: Data transfer object with optional annotations (rating, tags, notes)

**Preset:**
- Purpose: Represents a plugin preset file with metadata
- Examples: `src/shared/types.ts`, `src/main/services/PresetParser.ts`
- Pattern: File-backed entity with parsed metadata and user annotations

**DatabaseManager:**
- Purpose: SQLite abstraction with schema migrations
- Examples: `src/main/db/DatabaseManager.ts`
- Pattern: Repository pattern with versioned migrations (V2-V8)

**Service Classes:**
- Purpose: Encapsulate domain logic separate from IPC handlers
- Examples: `PluginScanner`, `LibraryService`, `PresetService`, `YabridgeService`
- Pattern: Constructor injection for dependencies

**Zustand Stores:**
- Purpose: Client-side state containers with actions
- Examples: `usePluginStore`, `usePresetStore`, `useYabridgeStore`
- Pattern: Single store per domain with combined state/actions

## Entry Points

**Main Process Entry:**
- Location: `src/main/index.ts`
- Triggers: Electron app startup
- Responsibilities: Initialize services, register IPC handlers, create BrowserWindow

**Renderer Entry:**
- Location: `src/renderer/src/main.tsx`
- Triggers: BrowserWindow loads HTML
- Responsibilities: Mount React app root

**Preload Entry:**
- Location: `src/preload/index.ts`
- Triggers: BrowserWindow preload script
- Responsibilities: Expose `window.api` via contextBridge

## Error Handling

**Strategy:** Try-catch with console.error logging

**Patterns:**
- Services: throw errors up to IPC handlers
- IPC handlers: errors propagate to renderer as rejected promises
- Stores: catch errors in async actions, log to console
- UI: Some alert() dialogs for user-facing errors

## Cross-Cutting Concerns

**Logging:** console.error for errors, no structured logging framework

**Validation:**
- Path validation in YabridgeService (injection prevention)
- Preset path conflict validation in usePluginStore
- SQLite constraints (UNIQUE, CHECK) for data integrity

**Authentication:** None (local desktop application)

**Platform Detection:** `process.platform` exposed via preload, used for Linux-specific yabridge features

---

*Architecture analysis: 2026-01-18*
