# Technology Stack: Plugin Assistant

## Core Frameworks

- **Runtime:** Electron (Main Process) + Node.js
- **Frontend Framework:** React 19 (Renderer Process)
- **Language:** TypeScript
- **Build Tool:** electron-vite

## UI & Styling

- **Styling:** Tailwind CSS 3
- **Component Primitives:** Radix UI
- **Icons:** Lucide React
- **Animations:** Framer Motion
- **Virtualization:** TanStack Virtual (@tanstack/react-virtual)
- **Command Interface:** cmdk
- **Utility Libraries:** `clsx`, `tailwind-merge`, `class-variance-authority`

## State & Data

- **State Management:** Zustand
- **Database:** SQLite (via `better-sqlite3`)
- **ID Generation:** `uuid`

## Development & Quality

- **Linter:** ESLint
- **Formatter:** Prettier
- **Type Checking:** TypeScript
- **Testing:** Custom test suite (node-based and electron-based)
