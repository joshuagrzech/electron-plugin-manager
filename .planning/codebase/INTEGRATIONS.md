# External Integrations

**Analysis Date:** 2026-01-18

## APIs & External Services

**None detected** - This is a local-first desktop application with no external API integrations.

**Command-Line Tool Integration:**
- yabridge/yabridgectl - Linux VST bridge utility
  - Integration: `src/main/services/YabridgeService.ts`
  - Methods: Check installation, get status, add/remove paths, sync
  - Executed via: `child_process.exec()`
  - Commands: `yabridgectl --version`, `yabridgectl status`, `yabridgectl add`, `yabridgectl rm`, `yabridgectl sync`

## Data Storage

**Databases:**
- SQLite3 (via better-sqlite3)
  - Location:
    - Development: `[project-root]/plugins.dev.db`
    - Production: `[app.getPath('userData')]/plugins.db`
  - Client: better-sqlite3 12.6.0
  - Schema: Managed by `src/main/db/DatabaseManager.ts`
  - Tables: `plugins`, `presets`, `plugin_tags`, `preset_tags`, `tags`, `preset_plugins`
  - Migration: In-code schema versioning with column detection

**File Storage:**
- Local filesystem only
  - Plugin scan directories: User-configured paths for VST2/VST3/AU/CLAP plugins
  - Preset files: Managed by `src/main/services/PresetParser.ts` and `src/main/services/PresetService.ts`
  - Plugin metadata: Logos stored as base64 in database or file paths
  - User data: `localStorage` in renderer (scan paths, UI state)
  - App icons: `resources/icon.png`

**Caching:**
- None (uses in-memory state via Zustand stores)

## Authentication & Identity

**Auth Provider:**
- None - Single-user local application
  - No authentication layer
  - No user accounts
  - No multi-user support

## Monitoring & Observability

**Error Tracking:**
- None

**Logs:**
- Console output only
  - Main process: Node.js console
  - Renderer process: Browser console
  - No structured logging framework
  - No log aggregation or persistence

## CI/CD & Deployment

**Hosting:**
- Not applicable (desktop application)

**Distribution:**
- Electron Builder (configured)
  - Update server placeholder: `https://example.com/auto-updates` (generic provider)
  - Electron download mirror: `https://npmmirror.com/mirrors/electron/`
  - Targets: Linux (AppImage, Snap, Deb), Windows (NSIS), macOS (DMG)
  - Auto-update: electron-updater 6.3.9 included but not actively implemented

**CI Pipeline:**
- None detected
  - No `.github/workflows/`, `.gitlab-ci.yml`, or other CI config files

## Environment Configuration

**Required env vars:**
- `NODE_ENV` - Switches database location (development vs production)
- `ELECTRON_RENDERER_URL` - Used in development for HMR

**Optional env vars:**
- None

**Secrets location:**
- Not applicable (no external services requiring secrets)

## Webhooks & Callbacks

**Incoming:**
- None

**Outgoing:**
- None

## IPC Communication

**Electron IPC:**
- Architecture: Main process ↔ Renderer process communication
- Bridge: `src/preload/index.ts` exposes APIs via `contextBridge`
- Channels (all via `ipcMain.handle` / `ipcRenderer.invoke`):
  - Database operations: `db:get-plugins`, `db:get-all-presets`, `db:update-plugin-annotations`, `db:get-all-manufacturers`, `db:get-all-tags`, `db:add-plugin-tag`, `db:remove-plugin-tag`, `db:delete-tag-global`
  - Preset operations: `db:get-presets-for-plugin`, `db:upsert-preset`, `db:update-preset-annotations`, `db:get-all-preset-tags`, `db:add-preset-tag`, `db:remove-preset-tag`, `db:associate-preset-plugin`, `db:disassociate-preset-plugin`, `presets:scan`, `presets:scan-all`, `presets:create-manual`, `presets:move`, `presets:duplicate`, `db:add-plugin-preset-path`, `db:remove-plugin-preset-path`
  - Plugin scanning: `scanner:start`
  - File system: `dialog:openDirectory`
  - Yabridge: `yabridge:check-install`, `yabridge:get-status`, `yabridge:add-path`, `yabridge:remove-path`, `yabridge:sync`

## File System Access

**System Dialogs:**
- Electron's `dialog.showOpenDialog()` for directory selection
- Exposed via IPC: `dialog:openDirectory`

**File Operations:**
- Node.js `fs` module in main process
- Operations:
  - Read plugin files (VST2, VST3, AU, CLAP scanning)
  - Read/write preset files
  - Parse plugin metadata
  - Move/duplicate preset files

**Platform Detection:**
- `process.platform` - Determines OS-specific behavior
- Available in preload: `api.platform`

## Native Dependencies

**better-sqlite3:**
- Native Node.js addon for SQLite
- Requires compilation for target platform
- Handled by electron-builder: `npmRebuild: false` (relies on electron-builder's rebuild process)
- Post-install: `electron-builder install-app-deps`

---

*Integration audit: 2026-01-18*
