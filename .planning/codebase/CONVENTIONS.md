# Coding Conventions

**Analysis Date:** 2026-01-18

## Naming Patterns

**Files:**
- React components: PascalCase (e.g., `PluginTable.tsx`, `DetailDrawer.tsx`)
- Services: PascalCase with Service suffix (e.g., `PluginScanner.ts`, `LibraryService.ts`)
- Stores: camelCase with `use` prefix (e.g., `usePluginStore.ts`, `usePresetStore.ts`)
- Types: PascalCase in single `types.ts` file
- Tests: snake_case with `_test.js` suffix (e.g., `crud_prototype_test.js`)

**Functions:**
- camelCase for all functions and methods
- React components use PascalCase function names
- Async methods do not use `Async` suffix
- Store actions use verb-first naming: `loadPlugins`, `addTag`, `setFilter`

**Variables:**
- camelCase for local variables and parameters
- UPPER_SNAKE_CASE for constants (e.g., `TEST_DIR`, `COMPONENTS_DIR`)
- State interfaces use `State` suffix (e.g., `PluginState`, `PresetState`)

**Types:**
- Interfaces for all data structures (e.g., `Plugin`, `Preset`, `Tag`)
- Type unions for enums: `type PluginFormat = 'VST2' | 'VST3' | 'AU' | 'CLAP'`
- Props interfaces named `[Component]Props` (e.g., `PluginTableProps`, `DetailDrawerProps`)

## Code Style

**Formatting:**
- Prettier enforced via `npm run format`
- Config: `.prettierrc.yaml`
  - `singleQuote: true`
  - `semi: false`
  - `printWidth: 100`
  - `trailingComma: none`

**Indentation:**
- 2 spaces (enforced via `.editorconfig`)
- LF line endings
- UTF-8 encoding
- Final newline required

**Linting:**
- ESLint flat config: `eslint.config.mjs`
- Extends: `@electron-toolkit/eslint-config-ts`, `eslint-plugin-react`
- React hooks rules enabled
- React Refresh rules for Vite HMR
- Run: `npm run lint`

## Import Organization

**Order:**
1. Node.js built-ins (`fs`, `path`)
2. External packages (`react`, `zustand`, `electron`, `better-sqlite3`)
3. Internal absolute imports (`@electron-toolkit/utils`)
4. Relative imports - parent directories first (`../../shared/types`)
5. Relative imports - same directory last (`./components/Layout`)

**Path Aliases:**
- `@renderer/*` maps to `src/renderer/src/*` (configured in `tsconfig.web.json`)
- No other aliases defined; most imports use relative paths

**Examples:**
```typescript
// Main process (src/main/index.ts)
import { app, shell, BrowserWindow, ipcMain, dialog } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { DatabaseManager } from './db/DatabaseManager'

// Renderer (src/renderer/src/App.tsx)
import { useEffect, useMemo, useState } from 'react'
import { Layout } from './components/Layout'
import { usePluginStore } from './store/usePluginStore'
import { Plugin } from '../../../shared/types'
```

## Error Handling

**Patterns:**
- try/catch blocks in all async operations
- Console logging errors with `console.error()`
- Errors not rethrown unless needed by caller
- No global error boundary in place

**Main Process:**
```typescript
try {
  const plugins = dbManager.getAllPlugins()
  return plugins
} catch (error) {
  console.error('Failed to get plugins:', error)
  // No rethrow - silently fails
}
```

**Renderer/Store:**
```typescript
try {
  // @ts-ignore
  await window.api.someAction()
  set({ data: result })
} catch (error) {
  console.error('Failed to perform action:', error)
}
```

**Service Layer:**
```typescript
try {
  // Operation
} catch (error) {
  console.error(`Error scanning directory ${dir}:`, error)
  // Continue execution, return partial results
}
```

## Logging

**Framework:** Native `console` methods

**Patterns:**
- `console.error()` for caught exceptions
- `console.log()` for test pass/fail messages
- No structured logging or log levels
- No log aggregation

**When to Log:**
- Always log caught errors with context
- Log test results with PASS/FAIL prefix

## Comments

**When to Comment:**
- Inline comments sparingly for non-obvious logic
- No JSDoc/TSDoc on functions
- TODO comments not observed in source

**Style:**
```typescript
// HMR for renderer base on electron-vite cli.
// Load the remote URL for development or the local html file for production.
```

## Function Design

**Size:**
- Functions generally under 50 lines
- Complex UI components may be longer (e.g., `App.tsx` at 332 lines)

**Parameters:**
- Destructure props in function signature for React components
- Use positional parameters for services, named objects for complex updates

**Return Values:**
- Explicit return types on TypeScript functions
- React components return `React.ReactElement`
- Async functions return `Promise<T>`

**Examples:**
```typescript
// Component with destructured props
export function PluginTable({ plugins }: PluginTableProps): React.ReactElement {

// Service method with clear return type
public async scan(directories: string[]): Promise<string[]> {

// Store action with implicit void return
loadPlugins: async () => {
```

## Module Design

**Exports:**
- Named exports preferred over default exports
- One export per file for components
- Multiple exports from type files

**Barrel Files:**
- Not used; direct imports to specific files

**Class vs Function:**
- Services use classes (`PluginScanner`, `DatabaseManager`, `LibraryService`)
- React components use functions
- Stores use Zustand's `create()` function

## React Patterns

**State Management:**
- Zustand for global state (`usePluginStore`, `usePresetStore`)
- Local `useState` for component-specific state
- No Redux, no Context API (besides Zustand)

**Component Structure:**
```typescript
interface ComponentProps {
  // Props definition
}

export function Component({ prop1, prop2 }: ComponentProps): React.ReactElement {
  // Hooks first
  const { storeValue } = useStore()
  const [localState, setLocalState] = useState()

  // Effects
  useEffect(() => {}, [])

  // Memoized values
  const computed = useMemo(() => {}, [])

  // Event handlers (inline or defined before return)
  const handleClick = () => {}

  // Return JSX
  return (
    <div>...</div>
  )
}
```

**Styling:**
- Tailwind CSS classes inline
- Conditional classes using template literals
- No CSS modules or styled-components

## IPC Communication

**Channel Naming:**
- Namespaced with colon: `db:get-plugins`, `scanner:start`, `yabridge:sync`
- Format: `domain:action` or `domain:action-subaction`

**Handler Registration:**
- All in `src/main/index.ts` using `ipcMain.handle()`
- Handlers are synchronous or async arrow functions

**Preload API:**
- Exposed via `contextBridge` in `src/preload/index.ts`
- All methods typed with return types
- Accessed via `window.api.*` in renderer

## Database Patterns

**ORM:** None; raw better-sqlite3

**Migrations:**
- Inline migration methods: `migrateV2()`, `migrateV3()`, etc.
- Column existence checks before ALTER TABLE
- Called sequentially in `initializeSchema()`

**Query Style:**
- Prepared statements for all queries
- Named parameters with `@` prefix
- Transaction wrapping for batch operations

```typescript
const stmt = this.db.prepare(`
  INSERT INTO plugins (id, name, path)
  VALUES (@id, @name, @path)
  ON CONFLICT(path) DO UPDATE SET name = excluded.name
`);
stmt.run(params);
```

---

*Convention analysis: 2026-01-18*
