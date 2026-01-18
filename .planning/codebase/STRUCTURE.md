# Codebase Structure

**Analysis Date:** 2026-01-18

## Directory Layout

```
electron-plugin-manager/
├── src/                      # Source code
│   ├── main/                 # Main process (backend)
│   │   ├── db/               # Database layer
│   │   ├── services/         # Business logic services
│   │   └── index.ts          # Entry point & IPC handlers
│   ├── preload/              # Preload scripts (IPC bridge)
│   │   ├── index.ts          # API exposure
│   │   └── index.d.ts        # TypeScript declarations
│   ├── renderer/             # Renderer process (frontend)
│   │   └── src/
│   │       ├── components/   # React components
│   │       ├── store/        # Zustand state stores
│   │       ├── assets/       # Static assets (images, SVG)
│   │       ├── App.tsx       # Root component
│   │       └── main.tsx      # React entry point
│   └── shared/               # Shared TypeScript types
│       └── types.ts          # Plugin, Preset, Tag interfaces
├── tests/                    # Test files
│   ├── components/           # Component tests
│   ├── db/                   # Database tests
│   ├── scanner/              # Scanner tests
│   ├── services/             # Service tests
│   └── main/                 # Main process tests
├── build/                    # Build resources (icons)
├── resources/                # App resources (icons)
├── out/                      # Compiled output (electron-vite)
├── conductor/                # Planning/tracking docs
└── .planning/                # GSD planning documents
```

## Directory Purposes

**`src/main/`:**
- Purpose: Electron main process code
- Contains: Application entry, IPC handler registration, service initialization
- Key files: `index.ts` (8.6KB - main entry with all IPC handlers)

**`src/main/db/`:**
- Purpose: Database abstraction layer
- Contains: DatabaseManager class with schema, migrations, CRUD operations
- Key files: `DatabaseManager.ts` (539 lines - all database logic)

**`src/main/services/`:**
- Purpose: Business logic services
- Contains: Domain services decoupled from IPC layer
- Key files:
  - `PluginScanner.ts` - Filesystem plugin discovery
  - `LibraryService.ts` - Plugin persistence orchestration
  - `PresetService.ts` - Preset directory scanning
  - `PresetParser.ts` - Preset file metadata extraction
  - `YabridgeService.ts` - Linux yabridge CLI integration

**`src/preload/`:**
- Purpose: Secure IPC bridge between main and renderer
- Contains: Context bridge API definitions
- Key files:
  - `index.ts` - API implementation with ipcRenderer.invoke calls
  - `index.d.ts` - TypeScript declarations for window.api

**`src/renderer/src/`:**
- Purpose: React frontend application
- Contains: Components, stores, entry points
- Key files:
  - `App.tsx` (332 lines) - Main app component with routing/layout
  - `main.tsx` - React DOM render entry

**`src/renderer/src/components/`:**
- Purpose: React UI components
- Contains: Presentational and container components
- Key files:
  - `Layout.tsx` - App shell with sidebar
  - `Sidebar.tsx` - Navigation, filters, tag management
  - `PluginTable.tsx` - Plugin list display
  - `PresetList.tsx` - Plugin-specific preset view
  - `PresetBrowser.tsx` - Global preset browser
  - `DetailDrawer.tsx` - Slide-out panel for plugin details
  - `TaggingSystem.tsx` - Tag input/display component
  - `StarRating.tsx`, `FavoriteToggle.tsx` - Rating widgets
  - `NoteEditor.tsx` - Textarea for plugin notes
  - `CategorySelector.tsx` - Dropdown for plugin categories
  - `ManufacturerInput.tsx` - Autocomplete for manufacturers
  - `SettingsModal.tsx` - Settings dialog wrapper
  - `YabridgeSettings.tsx` - Yabridge configuration UI

**`src/renderer/src/store/`:**
- Purpose: Zustand state management
- Contains: State stores with actions
- Key files:
  - `usePluginStore.ts` - Plugin state, filters, tags, settings
  - `usePresetStore.ts` - Preset state, scanning, search
  - `useYabridgeStore.ts` - Yabridge status and operations

**`src/shared/`:**
- Purpose: Shared TypeScript interfaces
- Contains: Type definitions used by all processes
- Key files: `types.ts` - Plugin, Preset, Tag, PluginFormat, YabridgeStatus

**`tests/`:**
- Purpose: Test files (custom Node.js-based tests)
- Contains: Verification scripts organized by domain
- Key files: Various `*_test.js` files for components, db, scanner, services

## Key File Locations

**Entry Points:**
- `src/main/index.ts`: Main process entry, IPC handlers
- `src/renderer/src/main.tsx`: React entry point
- `src/preload/index.ts`: Preload script entry

**Configuration:**
- `package.json`: Dependencies, scripts
- `electron.vite.config.ts`: Vite configuration for Electron
- `electron-builder.yml`: Build/packaging configuration
- `tsconfig.json`, `tsconfig.node.json`, `tsconfig.web.json`: TypeScript configs
- `tailwind.config.js`: Tailwind CSS configuration
- `eslint.config.mjs`: ESLint configuration

**Core Logic:**
- `src/main/db/DatabaseManager.ts`: All database operations
- `src/main/services/`: All business services
- `src/renderer/src/store/`: All client state

**Testing:**
- `tests/db/`: Database schema and CRUD tests
- `tests/scanner/`: Plugin scanner tests
- `tests/components/`: UI component tests
- `tests/services/`: Service logic tests

## Naming Conventions

**Files:**
- Components: PascalCase.tsx (e.g., `PluginTable.tsx`, `DetailDrawer.tsx`)
- Stores: use{Domain}Store.ts (e.g., `usePluginStore.ts`)
- Services: PascalCase.ts (e.g., `PluginScanner.ts`, `DatabaseManager.ts`)
- Tests: snake_case_test.js (e.g., `schema_prototype_test.js`)
- Types: lowercase.ts (e.g., `types.ts`)

**Directories:**
- Lowercase with underscores for multi-word (e.g., none currently)
- Lowercase single words (e.g., `components`, `store`, `services`)

**Exports:**
- Components: Named exports (`export function Layout`)
- Stores: Named exports (`export const usePluginStore`)
- Services: Class exports (`export class DatabaseManager`)

## Where to Add New Code

**New Feature (full stack):**
- Types: `src/shared/types.ts`
- Database: Add methods to `src/main/db/DatabaseManager.ts`, add migration if needed
- Service: Create new file in `src/main/services/` or add to existing
- IPC: Add handler in `src/main/index.ts`
- Preload: Add API method in `src/preload/index.ts` and `index.d.ts`
- Store: Add to existing store or create new in `src/renderer/src/store/`
- UI: Add component in `src/renderer/src/components/`
- Tests: Add to appropriate `tests/` subdirectory

**New Component:**
- Implementation: `src/renderer/src/components/{ComponentName}.tsx`
- Import in parent component (likely `App.tsx` or existing container)

**New Service:**
- Implementation: `src/main/services/{ServiceName}.ts`
- Instantiate in `src/main/index.ts` during app.whenReady()
- Register IPC handlers in same file

**New Store:**
- Implementation: `src/renderer/src/store/use{Domain}Store.ts`
- Import and use in relevant components

**Utilities:**
- Shared helpers: `src/shared/` (if needed by multiple processes)
- Main-only helpers: Keep in service files or create `src/main/utils/`
- Renderer-only helpers: Create `src/renderer/src/utils/`

## Special Directories

**`out/`:**
- Purpose: Compiled JavaScript output from electron-vite
- Generated: Yes (by `npm run build` or `npm run dev`)
- Committed: No (in .gitignore)

**`node_modules/`:**
- Purpose: npm dependencies
- Generated: Yes (by `npm install`)
- Committed: No (in .gitignore)

**`coverage/`:**
- Purpose: Test coverage reports
- Generated: Yes (by test runner)
- Committed: No

**`conductor/`:**
- Purpose: Project planning and tracking documents
- Generated: No (manual/AI-assisted)
- Committed: Yes

**`.planning/`:**
- Purpose: GSD codebase analysis documents
- Generated: Yes (by map-codebase command)
- Committed: Situational

**`build/`:**
- Purpose: Build resources (app icons for different platforms)
- Generated: No (static assets)
- Committed: Yes

**`resources/`:**
- Purpose: Application resources (icons)
- Generated: No (static assets)
- Committed: Yes

---

*Structure analysis: 2026-01-18*
