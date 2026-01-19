# Technology Stack

**Analysis Date:** 2026-01-18

## Languages

**Primary:**
- TypeScript 5.9.3 - All application code (main process, renderer, preload, shared types)

**Secondary:**
- JavaScript - Configuration files and tests

## Runtime

**Environment:**
- Electron 39.2.6 (Chromium + Node.js)
- Node.js 25.2.1 (detected in environment)

**Package Manager:**
- npm 11.6.2
- Lockfile: `package-lock.json` (present)

## Frameworks

**Core:**
- Electron 39.2.6 - Desktop application framework
- React 19.2.1 - UI rendering
- Vite 7.2.6 - Build tooling via electron-vite

**Testing:**
- No dedicated test framework - Uses Node.js for custom test scripts
- Sinon 21.0.1 - Test doubles/mocking (devDependency)

**Build/Dev:**
- electron-vite 5.0.0 - Development and build orchestration
- electron-builder 26.0.12 - Application packaging and distribution
- Vite 7.2.6 - Module bundling and HMR
- TypeScript 5.9.3 - Type checking and compilation

## Key Dependencies

**Critical:**
- better-sqlite3 12.6.0 - Local SQLite database for plugin/preset metadata
- zustand 5.0.10 - Global state management (stores for plugins, presets, yabridge)

**Infrastructure:**
- @electron-toolkit/utils 4.0.0 - Electron development utilities
- @electron-toolkit/preload 3.0.2 - IPC bridge helpers
- uuid 13.0.0 - Unique ID generation for database records

**UI Component Libraries:**
- @radix-ui/react-* (accordion, dialog, scroll-area, slot, tabs, toast) - Headless UI primitives
- framer-motion 12.27.0 - Animation library
- lucide-react 0.562.0 - Icon library
- @tanstack/react-virtual 3.13.18 - Virtual scrolling for large lists
- cmdk 1.1.1 - Command palette component

**Styling:**
- tailwindcss 3.4.19 - Utility-first CSS framework
- tailwindcss-animate 1.0.7 - Animation utilities
- postcss 8.5.6 - CSS processing
- autoprefixer 10.4.23 - CSS vendor prefixing
- class-variance-authority 0.7.1 - Component variant styling utilities
- tailwind-merge 3.4.0 - Tailwind class merging
- clsx 2.1.1 - Conditional class names

**Code Quality:**
- ESLint 9.39.1 - Linting
- Prettier 3.7.4 - Code formatting
- @electron-toolkit/eslint-config-ts 3.1.0 - TypeScript ESLint rules
- @electron-toolkit/eslint-config-prettier 3.0.0 - Prettier compatibility
- eslint-plugin-react 7.37.5 - React linting rules
- eslint-plugin-react-hooks 7.0.1 - React Hooks linting
- eslint-plugin-react-refresh 0.4.24 - React Fast Refresh compatibility

**Updates:**
- electron-updater 6.3.9 - Auto-update functionality (configured but not actively used)

## Configuration

**Environment:**
- No `.env` files detected
- Environment variables used: `NODE_ENV`, `ELECTRON_RENDERER_URL`
- Runtime detection: `process.platform` for OS-specific logic
- Database path switches based on `NODE_ENV` (development vs production)

**Build:**
- `electron-builder.yml` - Application packaging configuration
- `electron.vite.config.ts` - Vite build configuration for main/preload/renderer
- `tsconfig.json` - Root TypeScript configuration
- `tsconfig.node.json` - Node environment (main/preload)
- `tsconfig.web.json` - Web environment (renderer)
- `tailwind.config.js` - Tailwind CSS configuration
- `postcss.config.js` - PostCSS processing
- `eslint.config.mjs` - ESLint rules
- `.prettierrc.yaml` - Code formatting rules (singleQuote, no semi, 100 width)

**TypeScript:**
- Path alias: `@renderer/*` maps to `src/renderer/src/*`
- JSX mode: `react-jsx` (React 19 automatic runtime)
- Composite project references for main/preload/renderer separation

## Platform Requirements

**Development:**
- Node.js 25.2.1+ (no version constraint file detected)
- npm 11.6.2+
- OS: Linux (primary), Windows, macOS (cross-platform via Electron)

**Production:**
- Linux: AppImage, Snap, Deb packages
- Windows: NSIS installer
- macOS: DMG installer
- App ID: `com.electron.app`
- Product name: `temp_init` (placeholder, should be updated)

**External Tools:**
- yabridge (optional) - Windows VST bridge for Linux audio plugins
- Accessed via `yabridgectl` command-line tool

---

*Stack analysis: 2026-01-18*
