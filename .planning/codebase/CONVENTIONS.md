# Coding Conventions

**Analysis Date:** 2026-01-18

## Naming Patterns

**Files:**
- Components: PascalCase (e.g., `PluginTable.tsx`, `DetailDrawer.tsx`, `MainLayout.tsx`)
- Services: PascalCase (e.g., `PluginScanner.ts`, `LibraryService.ts`, `YabridgeService.ts`)
- Stores: camelCase with "use" prefix (e.g., `usePluginStore.ts`, `usePresetStore.ts`, `useAppStore.ts`)
- Utilities: camelCase (e.g., `utils.ts`)
- Type definitions: lowercase (e.g., `types.ts`)
- Test files: `.test.ts` suffix for Node tests, `.js` for integration tests

**Functions:**
- camelCase for functions and methods (e.g., `scanDirectory`, `loadPlugins`, `createPluginEntry`)
- React components use PascalCase (e.g., `PluginTable`, `DetailDrawer`, `MainLayout`)
- Event handlers use `on` prefix (e.g., `onChange`, `onToggle`, `onClose`)
- Boolean return functions use `is` prefix (e.g., `isInstalled`)

**Variables:**
- camelCase for local variables (e.g., `selectedPlugin`, `filteredPlugins`, `isScanning`)
- UPPER_CASE for constants defined at module level
- Boolean variables use `is` or `has` prefix (e.g., `isScanning`, `isFavorite`, `isBridged`)

**Types:**
- PascalCase for interfaces and types (e.g., `Plugin`, `Preset`, `YabridgeStatus`, `ColumnInfo`)
- Type unions use PascalCase (e.g., `PluginFormat`)
- Prop interfaces use component name + "Props" (e.g., `PluginTableProps`, `ButtonProps`)

## Code Style

**Formatting:**
- Prettier (v3.7.4) - configured via `@electron-toolkit/eslint-config-prettier`
- Auto-formatting via `npm run format` command
- 2-space indentation
- Single quotes for strings (TypeScript default)
- Semicolons required
- Trailing commas in multiline

**Linting:**
- ESLint (v9.39.1) with flat config system
- Config: `eslint.config.mjs`
- Extends:
  - `@electron-toolkit/eslint-config-ts` (TypeScript rules)
  - `@electron-toolkit/eslint-config-prettier` (Prettier integration)
  - `eslint-plugin-react` (React best practices)
  - `eslint-plugin-react-hooks` (hooks rules)
  - `eslint-plugin-react-refresh` (HMR rules)
- Test files exempt from: `@typescript-eslint/no-require-imports`, `@typescript-eslint/explicit-function-return-type`, `@typescript-eslint/no-unused-vars`, `no-undef`

## Import Organization

**Order:**
1. Node built-ins (e.g., `import fs from 'fs'`, `import path from 'path'`)
2. External packages (e.g., `import { create } from 'zustand'`, `import React from 'react'`)
3. Electron APIs (e.g., `import { app, ipcMain } from 'electron'`)
4. Internal absolute imports (e.g., `import { Plugin } from '../../../shared/types'`)
5. Relative imports from parent directories (e.g., `import { usePluginStore } from '../store/usePluginStore'`)
6. Relative imports from current directory (e.g., `import { cn } from './utils'`)
7. Asset imports (e.g., `import icon from '../../resources/icon.png?asset'`)

**Path Aliases:**
- `@renderer/*` → `src/renderer/src/*` (configured in `tsconfig.web.json` and `electron.vite.config.ts`)
- Used in renderer components: `import { cn } from '@renderer/lib/utils'`

## Error Handling

**Patterns:**
- Async functions use try-catch blocks
- Console.error for logging errors before re-throwing or returning fallback
- Services throw errors up to caller (e.g., `YabridgeService` throws on validation failure)
- Store actions catch and log errors, don't throw to UI
- Database operations don't catch - let errors propagate
- User-facing errors use `alert()` or toast notifications

**Example from `usePluginStore.ts`:**
```typescript
updatePlugin: async (id, updates) => {
  try {
    await window.api.updatePluginAnnotations(id, updates)
    set((state) => ({
      plugins: state.plugins.map((p) => (p.id === id ? { ...p, ...updates } : p))
    }))
  } catch (error) {
    console.error('Failed to update plugin:', error)
  }
}
```

**Validation:**
- Input validation in services before execution
- Path validation in `YabridgeService.addPath()` prevents command injection
- Database constraints enforce data integrity (e.g., `UNIQUE`, `NOT NULL`, `CHECK`)

## Logging

**Framework:** Console (no structured logging library)

**Patterns:**
- `console.error()` for errors with context: `console.error('Failed to load plugins:', error)`
- `console.log()` for test output: `console.log('PASS: Schema SQL is valid and correct.')`
- Main process: errors logged in IPC handlers and services
- Renderer process: errors logged in store actions and event handlers
- No debug/trace logging in production code

## Comments

**When to Comment:**
- Complex business logic or non-obvious algorithms
- TODO markers for incomplete features
- Schema migration functions include version number
- JSX sections with descriptive headers (e.g., `{/* Header with Title and Favorite */}`)

**JSDoc/TSDoc:**
- Minimal usage - not systematically applied
- Type safety via TypeScript interfaces rather than JSDoc
- No documentation comments on public APIs

## Function Design

**Size:**
- Keep functions focused on single responsibility
- Component render functions: 10-400 lines (complex UI components larger)
- Service methods: 5-30 lines typical
- Database methods: 10-50 lines typical

**Parameters:**
- Use object destructuring for multiple parameters
- Optional parameters marked with `?` in TypeScript
- Default parameters in function signature (e.g., `constructor(maxDepth: number = 5)`)
- React props always use interface with destructuring

**Return Values:**
- Explicit return types in TypeScript for public APIs
- Async functions return `Promise<T>`
- Database queries return typed arrays or objects
- React components return `React.ReactElement` or `React.ReactNode`

**Example:**
```typescript
public async scan(directories: string[]): Promise<string[]> {
  let results: string[] = []
  for (const dir of directories) {
    if (fs.existsSync(dir)) {
      const dirResults = await this.scanDirectory(dir, 0)
      results = results.concat(dirResults)
    }
  }
  return results
}
```

## Module Design

**Exports:**
- Named exports for utilities and services
- Default export for React components
- Export class directly: `export class PluginScanner { }`
- Export interface/type directly: `export interface Plugin { }`

**Barrel Files:**
- Not used - components imported directly from files
- UI components in `src/renderer/src/components/ui/` imported individually

## TypeScript Conventions

**Strictness:**
- Composite projects enabled (`tsconfig.json` references)
- Separate configs for web (`tsconfig.web.json`) and node (`tsconfig.node.json`)
- Type checking via `npm run typecheck:node` and `npm run typecheck:web`
- No type checking in test files (explicit exemptions)

**Type Assertions:**
- Database rows cast with `as Record<string, unknown>` then mapped
- Specific interfaces cast for known shapes: `as ColumnInfo[]`, `as Plugin[]`
- Type guards using `instanceof Error` for error handling

**Optionality:**
- Optional properties use `?` (e.g., `manufacturer?: string`)
- Optional function parameters use `?` (e.g., `dbPathOverride?: string`)
- Array defaults: `tags || []`, `user_preset_paths || []`
- String defaults: `manufacturer || 'Unknown'`, `category || 'Unknown'`

## React Conventions

**Component Structure:**
- Functional components with hooks (no class components)
- Props interface defined above component
- `React.forwardRef` for components needing ref forwarding
- Display name set for debugging: `Button.displayName = 'Button'`

**Hooks:**
- Custom hooks in `src/renderer/src/hooks/` (e.g., `useKeyboardShortcuts.ts`)
- Store hooks: Zustand pattern with `create<State>((set, get) => ({ }))`
- React hooks: `useState`, `useEffect`, `useMemo`, `useCallback`
- Hook dependencies always listed in deps array

**State Management:**
- Zustand for global state (no Redux/Context)
- Store pattern: state + actions in single object
- Optimistic updates in stores before API calls
- LocalStorage for persistence: `JSON.parse(localStorage.getItem('scanPaths') || '[]')`

**Styling:**
- Tailwind CSS utility classes
- `cn()` helper from `src/renderer/src/lib/utils.ts` merges classes
- Class Variance Authority (CVA) for component variants
- No CSS modules or styled-components

---

*Convention analysis: 2026-01-18*
