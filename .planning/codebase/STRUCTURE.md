# Codebase Structure

**Analysis Date:** 2026-01-18

## Directory Layout

```
electron-plugin-manager/
├── src/
│   ├── main/              # Electron main process (Node.js backend)
│   │   ├── db/            # Database management
│   │   ├── services/      # Business logic services
│   │   └── index.ts       # Main entry point
│   ├── preload/           # Security bridge between main and renderer
│   │   ├── index.ts       # Preload script
│   │   └── index.d.ts     # Type definitions for window.api
│   ├── renderer/          # Electron renderer process (React UI)
│   │   └── src/
│   │       ├── components/  # React components
│   │       ├── store/       # Zustand state stores
│   │       ├── hooks/       # Custom React hooks
│   │       ├── lib/         # Utility functions
│   │       ├── assets/      # CSS and static assets
│   │       ├── main.tsx     # React entry point
│   │       └── App.tsx      # Root React component
│   └── shared/            # Code shared across processes
│       └── types.ts       # TypeScript type definitions
├── tests/                 # Test files
├── resources/             # App icons and resources
├── build/                 # Build configuration
├── .planning/             # GSD planning documents
│   └── codebase/          # Codebase analysis docs
├── conductor/             # Project management
├── package.json           # Node dependencies and scripts
├── tsconfig.json          # TypeScript project references
├── tsconfig.node.json     # TypeScript config for main/preload
├── tsconfig.web.json      # TypeScript config for renderer
├── electron.vite.config.ts  # Build configuration
├── electron-builder.yml   # Packaging configuration
├── tailwind.config.js     # TailwindCSS configuration
├── eslint.config.mjs      # ESLint configuration
└── .prettierrc.yaml       # Prettier configuration
```

## Directory Purposes

**src/main:**
- Purpose: Backend logic running in Electron main process
- Contains: Entry point, IPC handlers, service initialization, app lifecycle management
- Key files: `index.ts` (9,919 bytes, orchestrates everything)

**src/main/db:**
- Purpose: Database layer - SQLite operations
- Contains: DatabaseManager class with CRUD operations, schema migrations
- Key files: `DatabaseManager.ts` (single file, 21,457 bytes)

**src/main/services:**
- Purpose: Business logic services for main process
- Contains: Domain services following single responsibility principle
- Key files:
  - `PluginScanner.ts` - Filesystem scanning for plugin files
  - `LibraryService.ts` - Orchestrates scanning and persistence
  - `PresetParser.ts` - Extracts metadata from preset files
  - `PresetService.ts` - Preset scanning and management
  - `YabridgeService.ts` - Wine bridge integration (Linux)

**src/preload:**
- Purpose: Security bridge exposing safe APIs to renderer
- Contains: API definitions exposed via contextBridge
- Key files:
  - `index.ts` - Runtime preload script with IPC wrappers
  - `index.d.ts` - TypeScript declarations for window.api

**src/renderer/src:**
- Purpose: React application UI
- Contains: All frontend code
- Key files:
  - `main.tsx` - React root mounting
  - `App.tsx` - Root component with mode switching (17,860 bytes)

**src/renderer/src/components:**
- Purpose: React UI components
- Contains: Functional components, both feature and UI primitives
- Key files:
  - `MainLayout.tsx` - App shell layout
  - `Sidebar.tsx` - Navigation sidebar
  - `PluginGrid.tsx`, `PluginTable.tsx`, `PluginCard.tsx` - Plugin views
  - `PresetBrowser.tsx`, `PresetList.tsx` - Preset management
  - `MaintenanceView.tsx` - Maintenance mode UI
  - `CommandPalette.tsx` - Keyboard-driven command interface
  - `DetailDrawer.tsx` - Side panel for item details
  - `SettingsModal.tsx` - App settings
  - Feature components: `TaggingSystem.tsx`, `StarRating.tsx`, `FavoriteToggle.tsx`, `NoteEditor.tsx`

**src/renderer/src/components/ui:**
- Purpose: Reusable UI primitives (shadcn/ui pattern)
- Contains: Radix UI wrappers with consistent styling
- Key files: `button.tsx`, `dialog.tsx`, `tabs.tsx`, `toast.tsx`, `badge.tsx`, `accordion.tsx`, `scroll-area.tsx`, `alert.tsx`

**src/renderer/src/store:**
- Purpose: Zustand state management stores
- Contains: Global state stores with actions
- Key files:
  - `usePluginStore.ts` - Plugin state, filtering, CRUD (9,777 bytes)
  - `usePresetStore.ts` - Preset state and operations (5,809 bytes)
  - `useAppStore.ts` - App-level state (mode switching)
  - `useYabridgeStore.ts` - Yabridge integration state

**src/renderer/src/hooks:**
- Purpose: Custom React hooks
- Contains: Reusable hook logic
- Key files: `useKeyboardShortcuts.ts`

**src/renderer/src/lib:**
- Purpose: Utility functions
- Contains: Helper functions
- Key files: `utils.ts` (likely cn() for className merging)

**src/renderer/src/assets:**
- Purpose: Static assets for renderer
- Contains: CSS, images, SVGs
- Key files: `main.css` - Global styles and TailwindCSS imports

**src/shared:**
- Purpose: Code shared between main and renderer processes
- Contains: TypeScript types used across process boundaries
- Key files: `types.ts` - Plugin, Preset, Tag, YabridgeStatus interfaces

**tests:**
- Purpose: Test suite
- Contains: Test files for various components and services
- Subdirectories: `db/`, `scanner/`, `components/`, `main/services/`

**resources:**
- Purpose: Application resources for packaging
- Contains: Icons for different platforms

**build:**
- Purpose: Build-time assets
- Contains: Icons and installer resources

**.planning/codebase:**
- Purpose: GSD codebase analysis documents
- Contains: Generated architecture and structure documentation

**conductor:**
- Purpose: Project planning and management
- Contains: Code style guides, project tracks

## Key File Locations

**Entry Points:**
- `src/main/index.ts`: Main process entry - IPC handlers, service initialization
- `src/renderer/src/main.tsx`: React mounting point
- `src/preload/index.ts`: Preload bridge script

**Configuration:**
- `package.json`: Dependencies, scripts, project metadata
- `tsconfig.json`: Root TypeScript config (project references)
- `tsconfig.node.json`: Main/preload TypeScript config
- `tsconfig.web.json`: Renderer TypeScript config (includes @renderer path alias)
- `electron.vite.config.ts`: Vite build configuration
- `electron-builder.yml`: Electron packaging configuration
- `tailwind.config.js`: TailwindCSS theme and plugin configuration
- `eslint.config.mjs`: ESLint rules
- `.prettierrc.yaml`: Code formatting rules

**Core Logic:**
- `src/main/db/DatabaseManager.ts`: All database operations
- `src/main/services/LibraryService.ts`: Plugin scanning orchestration
- `src/renderer/src/App.tsx`: Root UI component with mode routing
- `src/shared/types.ts`: Type contracts between processes

**Testing:**
- `tests/*.js`: Test verification scripts
- Test command runs 10+ test files sequentially

## Naming Conventions

**Files:**
- React components: PascalCase with `.tsx` extension (`PluginGrid.tsx`, `MainLayout.tsx`)
- React hooks: camelCase with `use` prefix (`usePluginStore.ts`, `useKeyboardShortcuts.ts`)
- Services: PascalCase with descriptive suffix (`PluginScanner.ts`, `DatabaseManager.ts`)
- Type files: lowercase (`types.ts`, `utils.ts`)
- UI primitives: lowercase (`button.tsx`, `toast.tsx`, `dialog.tsx`)

**Directories:**
- lowercase with hyphens for compound words: `src/main`, `src/renderer`, `components/ui`
- No special prefixes or suffixes

**Database:**
- SQLite database file: `plugins.dev.db` (development), `plugins.db` (production)
- Location: Project root (dev) or `app.getPath('userData')` (production)

## Where to Add New Code

**New Feature (Plugin-related):**
- Primary code: `src/renderer/src/components/[FeatureName].tsx`
- State management: Add to `src/renderer/src/store/usePluginStore.ts` or create new store
- Main process logic: `src/main/services/` (new service class)
- IPC handlers: `src/main/index.ts` (ipcMain.handle calls)
- Preload API: `src/preload/index.ts` (add to api object)
- Types: `src/shared/types.ts`
- Tests: `tests/[category]/[feature]_test.js`

**New Component/Module:**
- React component: `src/renderer/src/components/[ComponentName].tsx`
- If it's a reusable UI primitive: `src/renderer/src/components/ui/[component].tsx`
- Service class: `src/main/services/[ServiceName].ts`
- Store: `src/renderer/src/store/use[Domain]Store.ts`

**Utilities:**
- Shared helpers (renderer): `src/renderer/src/lib/utils.ts`
- Main process utilities: Add to relevant service or create new file in `src/main/services/`

**Database Schema Changes:**
- Add migration method to `src/main/db/DatabaseManager.ts`
- Call new migration from `migrateV2()` chain
- Update types in `src/shared/types.ts`

**Custom React Hook:**
- Location: `src/renderer/src/hooks/use[HookName].ts`
- Follow naming convention: `use` prefix + camelCase

**IPC Communication:**
1. Define handler in `src/main/index.ts`: `ipcMain.handle('channel:name', ...)`
2. Add method to preload API in `src/preload/index.ts`
3. Add TypeScript declaration in `src/preload/index.d.ts`
4. Call from renderer via `window.api.methodName()`

## Special Directories

**node_modules:**
- Purpose: npm dependencies
- Generated: Yes (npm install)
- Committed: No

**out:**
- Purpose: Built Electron application
- Generated: Yes (electron-vite build)
- Committed: No

**coverage:**
- Purpose: Test coverage reports
- Generated: Yes (test runs)
- Committed: No

**.git:**
- Purpose: Git version control
- Generated: Yes (git init)
- Committed: No

**.vscode:**
- Purpose: VS Code editor configuration
- Generated: No
- Committed: Yes

## Path Aliases

**@renderer:**
- Resolves to: `src/renderer/src/`
- Usage: `import { utils } from '@renderer/lib/utils'`
- Configured in: `electron.vite.config.ts` and `tsconfig.web.json`

## Build Output

**Development:**
- Command: `npm run dev`
- Output: Hot-reload dev server, no disk output

**Production Build:**
- Command: `npm run build`
- Output: `out/` directory with compiled main, preload, and renderer bundles

**Packaged App:**
- Commands: `npm run build:linux`, `npm run build:win`, `npm run build:mac`
- Output: Installable application packages

---

*Structure analysis: 2026-01-18*
