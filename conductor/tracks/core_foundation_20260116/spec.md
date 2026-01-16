# Track Specification: Core Foundation - Plugin Scanning & Library Visualization

## 1. Overview
This track focuses on establishing the essential data pipeline for the Electron Plugin Manager. It involves building the backend logic to scan user directories for VST, AU, and VST3 plugins, storing this metadata in a local SQLite database, and visualizing the result in a "Bespoke Spreadsheet" style interface.

## 2. Goals
-   **Recursive Scanning:** Robustly detect plugin files (.vst, .vst3, .component, .dll) in standard system directories.
-   **Data Persistence:** Efficiently store plugin details (Name, Manufacturer, Version, Format, Path) using SQLite.
-   **Visualization:** Present a high-performance, sortable, and filterable table of plugins.
-   **Safety:** Ensure scanning does not crash the main application process.

## 3. Key Features

### 3.1 Plugin Scanner (Backend)
-   **Input:** User-configurable list of directories to scan.
-   **Process:** Recursive file system traversal with `maxDepth` protection.
-   **Detection:** Identification of files by extension:
    -   VST2: `.dll` (Windows), `.vst` (macOS/Linux)
    -   VST3: `.vst3`
    -   AU: `.component` (macOS only)
-   **Output:** Array of raw file paths and basic metadata (size, created date).

### 3.2 Database Layer (Backend)
-   **Schema:** `plugins` table with columns:
    -   `id` (UUID)
    -   `name` (String, initially filename)
    -   `path` (String, Unique)
    -   `format` (Enum: VST2, VST3, AU)
    -   `manufacturer` (String, nullable)
    -   `version` (String, nullable)
    -   `scanned_at` (Datetime)
-   **Operations:** `upsertPlugin`, `getAllPlugins`, `searchPlugins`.

### 3.3 Main Interface (Frontend)
-   **Framework:** React + Tailwind CSS.
-   **Layout:** Dark-themed "Studio Pro" aesthetic.
-   **Component:** `PluginTable`
    -   Sortable headers.
    -   Rows displaying plugin data.
    -   Status indicators (e.g., "New", "Error").
-   **State:** `Zustand` store for `pluginList`, `scanningStatus` (Idle, Scanning, Error).

## 4. Technical Constraints
-   **IPC:** All file system and DB operations must happen in the Main process, exposed via `preload.js` to Renderer.
-   **Performance:** UI must handle 1000+ plugins without lag (virtualized list recommended for future, standard map for MVP).
-   **Security:** `contextIsolation: true`, `nodeIntegration: false`.

## 5. Mockups / Visual Reference
-   **Theme:** Charcoal background (#121212), Electric Blue Accents (#007AFF), Monospace fonts for paths/IDs.
-   **Table:** Condensed rows, minimal borders, high contrast text.
