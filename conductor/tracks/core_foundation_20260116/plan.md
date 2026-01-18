# Implementation Plan - Core Foundation

## Phase 1: Project Scaffolding & Configuration
- [x] Task: Initialize Electron + React + TypeScript project structure (e.g., using Electron Forge or Vite). 0749e9d
- [x] Task: Configure Tailwind CSS with the "Dark & Studio-Pro" theme (Charcoal/Electric Blue). 9f8313a
- [x] Task: Set up `Zustand` for state management and `better-sqlite3` build configuration for Electron. 7b2d8bb
- [x] Task: Conductor - User Manual Verification 'Phase 1: Project Scaffolding & Configuration' (Protocol in workflow.md) [checkpoint: 29b244b]

## Phase 2: Backend - Database & IPC Layer
- [x] Task: Design and Implement SQLite Schema b562690
    - [ ] Subtask: Write tests for database initialization and schema creation.
    - [ ] Subtask: Implement `DatabaseManager` class with `better-sqlite3`.
    - [ ] Subtask: Create migration for `plugins` table.
- [x] Task: Implement Plugin CRUD Operations 8823c92
    - [ ] Subtask: Write tests for `addPlugin`, `getPlugins` methods.
    - [ ] Subtask: Implement persistent storage logic for plugin metadata.
- [x] Task: Secure IPC Bridge Setup a50d829
    - [ ] Subtask: Define type-safe IPC channels (e.g., `db:get-plugins`).
    - [ ] Subtask: Implement `preload.js` context bridge.
    - [ ] Subtask: Wire up Main process handlers to DatabaseManager.
- [x] Task: Conductor - User Manual Verification 'Phase 2: Backend - Database & IPC Layer' (Protocol in workflow.md) [checkpoint: 22c6228]

## Phase 3: Backend - Plugin Scanner Service
- [x] Task: Implement File System Scanner cd81a7d
    - [ ] Subtask: Write tests for recursive directory scanning logic (mocking `fs`).
    - [ ] Subtask: Implement `PluginScanner` class to find `.vst`, `.vst3`, `.component` files.
    - [ ] Subtask: Add `maxDepth` limit and error handling for permission denied.
- [x] Task: Connect Scanner to Database 53b6f55
    - [ ] Subtask: Write tests for the scan-to-db pipeline.
    - [ ] Subtask: Implement logic to process scan results and batch insert/update into SQLite.
- [x] Task: Expose Scanner via IPC 011f2f9
    - [ ] Subtask: Add `scanner:start` IPC handler.
    - [ ] Subtask: Implement progress reporting (event emission) from Main to Renderer.
- [x] Task: Conductor - User Manual Verification 'Phase 3: Backend - Plugin Scanner Service' (Protocol in workflow.md) [checkpoint: 69625f0]

## Phase 4: Frontend - UI Implementation
- [x] Task: Build Main Layout Shell 29ccc21
    - [ ] Subtask: Create Sidebar and Main Content Area components.
    - [ ] Subtask: Apply global dark theme and typography.
- [x] Task: Implement Plugin Table Component 9d91923
    - [ ] Subtask: Create sortable table headers.
    - [ ] Subtask: Create data rows with conditional formatting (e.g., format badges).
- [x] Task: Connect UI to Real Data 69288a9
    - [ ] Subtask: Create Zustand store actions to call IPC methods.
    - [ ] Subtask: Fetch plugin list on app mount.
    - [ ] Subtask: Implement "Scan Now" button and progress indicator.
- [x] Task: Conductor - User Manual Verification 'Phase 4: Frontend - UI Implementation' (Protocol in workflow.md) [checkpoint: 97f7651]
