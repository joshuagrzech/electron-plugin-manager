# Technology Stack

## 1. Runtime & Framework
*   **Runtime:** Electron (Main Process) + Node.js
*   **Frontend:** React 19, TypeScript 5.9
*   **Build Tool:** Vite (via electron-vite)

## 2. Styling & UI Components
*   **Design System:** "Glass Rack" (Dark & Studio-Pro aesthetic)
*   **CSS:** Tailwind CSS (slate-950 backgrounds, cyan-400 accents)
*   **Component Foundation:** shadcn/ui + Radix UI Primitives
*   **Animations:** Framer Motion (spring physics, layout transitions)
*   **Interaction:** `cmdk` (Command Palette)

## 3. State Management & Database
*   **State:** Zustand
*   **Database:** SQLite (via `better-sqlite3`)

## 4. Communication
*   **IPC:** Electron Inter-Process Communication (type-safe bridge)

