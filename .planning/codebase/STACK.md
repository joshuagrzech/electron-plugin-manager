# Technology Stack

**Analysis Date:** 2026-01-18

## Languages

**Primary:**
- TypeScript 5.9.3 - All application code (main, preload, renderer)

**Secondary:**
- JavaScript (ESM) - Configuration files only (`eslint.config.mjs`, `postcss.config.js`, `tailwind.config.js`)

## Runtime

**Environment:**
- Node.js 25.2.1
- Electron 39.2.6 - Desktop application framework

**Package Manager:**
- npm 11.6.2
- Lockfile: `package-lock.json` (present)

## Frameworks

**Core:**
- React 19.2.1 - UI framework (renderer process)
- Electron 39.2.6 - Desktop application shell
- electron-vite 5.0.0 - Build tooling for Electron + Vite

**State Management:**
- Zustand 5.0.10 - Lightweight state management for React

**Testing:**
- No test framework detected (tests run via raw Node.js scripts)
- Sinon 21.0.1 - Available for mocking/stubbing

**Build/Dev:**
- Vite 7.2.6 - Bundler (via electron-vite)
- electron-builder 26.0.12 - Application packaging

## Key Dependencies

**Critical:**
- `better-sqlite3` 12.6.0 - Embedded SQLite database for plugin/preset storage
- `uuid` 13.0.0 - UUID generation for entity IDs
- `@electron-toolkit/utils` 4.0.0 - Electron utilities (app setup, shortcuts)
- `@electron-toolkit/preload` 3.0.2 - Preload script helpers

**Infrastructure:**
- `electron-updater` 6.3.9 - Auto-update support (configured but not actively used)

**Styling:**
- TailwindCSS 3.4.19 - Utility-first CSS framework
- PostCSS 8.5.6 - CSS processing
- Autoprefixer 10.4.23 - CSS vendor prefixing

**Code Quality:**
- ESLint 9.39.1 - Linting
- Prettier 3.7.4 - Code formatting
- `@electron-toolkit/eslint-config-ts` 3.1.0 - TypeScript ESLint config
- `eslint-plugin-react` 7.37.5 - React linting rules
- `eslint-plugin-react-hooks` 7.0.1 - React hooks linting
- `eslint-plugin-react-refresh` 0.4.24 - Fast refresh linting

## Configuration

**TypeScript:**
- Split configuration: `tsconfig.node.json` (main/preload), `tsconfig.web.json` (renderer)
- Uses `@electron-toolkit/tsconfig` base configs
- Path alias: `@renderer/*` maps to `src/renderer/src/*`

**Environment:**
- No `.env` files detected
- Development database: `plugins.dev.db` in project root
- Production database: `plugins.db` in Electron userData directory
- Electron mirror configured in `.npmrc` (npmmirror.com)

**Build:**
- `electron.vite.config.ts` - Vite configuration for all Electron processes
- `electron-builder.yml` - Application packaging configuration

**Styling:**
- `tailwind.config.js` - Custom colors (charcoal, electric-blue), system font stack
- `postcss.config.js` - TailwindCSS + Autoprefixer

**Code Style:**
- `.prettierrc.yaml` - Single quotes, no semicolons, 100 char width, no trailing commas
- `eslint.config.mjs` - Flat config with TypeScript, React, hooks, and refresh plugins

## Platform Requirements

**Development:**
- Node.js 25+ (uses modern ESM features)
- npm 11+
- Linux, macOS, or Windows

**Production:**
- Linux: AppImage, Snap, or Deb packages
- macOS: DMG (notarization disabled)
- Windows: NSIS installer

**External Tools (Linux-specific):**
- `yabridgectl` - Optional, for Windows VST bridging via yabridge

## Scripts

**Development:**
```bash
npm run dev          # Start development server with HMR
npm run start        # Preview production build
```

**Build:**
```bash
npm run build        # Typecheck + build
npm run build:linux  # Build Linux packages
npm run build:mac    # Build macOS package
npm run build:win    # Build Windows installer
```

**Quality:**
```bash
npm run lint         # Run ESLint
npm run format       # Run Prettier
npm run typecheck    # Run TypeScript checks (node + web)
npm run test         # Run all test scripts
```

---

*Stack analysis: 2026-01-18*
