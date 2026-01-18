# External Integrations

**Analysis Date:** 2026-01-18

## APIs & External Services

**None detected.**

This application is entirely offline/local. No external APIs, cloud services, or network requests are made for core functionality.

## Data Storage

**Databases:**
- SQLite via `better-sqlite3` 12.6.0
  - Connection: Embedded file-based database
  - Development path: `{project}/plugins.dev.db`
  - Production path: `{userData}/plugins.db`
  - Client: `src/main/db/DatabaseManager.ts`
  - Schema: Auto-migrating (V1-V8 migrations in DatabaseManager)

**Tables:**
- `plugins` - Audio plugin metadata and annotations
- `presets` - Plugin preset files and metadata
- `tags` - User-defined tags
- `plugin_tags` - Plugin-tag associations
- `preset_tags` - Preset-tag associations
- `plugin_preset_paths` - Configured preset folder locations
- `plugin_presets` - Plugin-preset associations (many-to-many)

**File Storage:**
- Local filesystem only
- Plugin files: User-selected directories (VST2/VST3/AU/CLAP)
- Preset files: User-configured factory/user preset folders

**Caching:**
- None (SQLite serves as persistent cache)

## Authentication & Identity

**Auth Provider:**
- None - Local desktop application with no user accounts

## Monitoring & Observability

**Error Tracking:**
- None - Console logging only

**Logs:**
- `console.error()` for error conditions
- No structured logging framework
- No log persistence

## CI/CD & Deployment

**Hosting:**
- Self-distributed desktop application
- No web hosting

**CI Pipeline:**
- None detected (no `.github/` directory)

**Auto-Update:**
- `electron-updater` 6.3.9 configured
- Update URL: `https://example.com/auto-updates` (placeholder)
- Not actively deployed

## Environment Configuration

**Required env vars:**
- None for core functionality

**Optional env vars:**
- `NODE_ENV` - Affects database path selection (development vs production)
- `ELECTRON_RENDERER_URL` - Set automatically by electron-vite for HMR

**Secrets location:**
- None required

## Webhooks & Callbacks

**Incoming:**
- None

**Outgoing:**
- None

## External Tool Integrations

**Yabridge (Linux-specific):**
- Purpose: Bridge Windows VST plugins to Linux
- Tool: `yabridgectl` (system command)
- Service: `src/main/services/YabridgeService.ts`
- Operations:
  - `yabridgectl --version` - Check installation
  - `yabridgectl status` - Get configured paths
  - `yabridgectl add '{path}'` - Add plugin directory
  - `yabridgectl rm '{path}'` - Remove plugin directory
  - `yabridgectl sync` - Sync bridged plugins

**Electron Native Dialogs:**
- `dialog.showOpenDialog()` - Directory picker for plugin/preset scanning
- `shell.openExternal()` - Open external URLs in browser

## IPC Communication

**Main Process Handlers (in `src/main/index.ts`):**

| Channel | Purpose |
|---------|---------|
| `db:get-plugins` | Fetch all plugins |
| `db:update-plugin-annotations` | Update plugin metadata |
| `db:get-all-manufacturers` | Get distinct manufacturers |
| `db:get-all-tags` | Get all tags |
| `db:get-plugin-tags` | Get tags for plugin |
| `db:add-plugin-tag` | Add tag to plugin |
| `db:remove-plugin-tag` | Remove tag from plugin |
| `db:delete-tag-global` | Delete tag everywhere |
| `db:get-presets-for-plugin` | Get presets for plugin |
| `db:get-all-presets` | Get all presets |
| `db:upsert-preset` | Create/update preset |
| `db:update-preset-annotations` | Update preset metadata |
| `db:get-all-preset-tags` | Get all preset tags |
| `db:add-preset-tag` | Add tag to preset |
| `db:remove-preset-tag` | Remove tag from preset |
| `db:associate-preset-plugin` | Link preset to plugin |
| `db:disassociate-preset-plugin` | Unlink preset from plugin |
| `db:add-plugin-preset-path` | Add preset folder |
| `db:remove-plugin-preset-path` | Remove preset folder |
| `scanner:start` | Scan directories for plugins |
| `presets:scan-all` | Scan all preset directories |
| `presets:create-manual` | Create new preset file |
| `presets:duplicate` | Duplicate preset file |
| `dialog:openDirectory` | Open directory picker |
| `yabridge:check-install` | Check yabridge installed |
| `yabridge:get-status` | Get yabridge status |
| `yabridge:add-path` | Add path to yabridge |
| `yabridge:remove-path` | Remove path from yabridge |
| `yabridge:sync` | Sync yabridge |

**Preload Bridge (`src/preload/index.ts`):**
- Exposes `window.api` object to renderer
- Type-safe IPC invoke wrappers
- Also exposes `window.electron` via `@electron-toolkit/preload`

---

*Integration audit: 2026-01-18*
