# Implementation Plan - Track: Align Application Core with Context-Driven Modes PRD

## Phase 1: Design System & Core Layout [checkpoint: 153b2b7]

Establish the "Glass Rack" visual identity and the main application shell.

- [x] Task: Configure Tailwind CSS Colors & Fonts f85c8d9
  - [x] Sub-task: Update `tailwind.config.js` with PRD color palette (Slate, Cyan, Amber, Emerald, Rose).
  - [x] Sub-task: Configure Inter font family.
  - [x] Sub-task: Create a visual test page to verify the palette.- [x] Task: Implement Global Layout Shell 174e4cd
  - [x] Sub-task: Create `MainLayout` component with background layers (Slate-950).
  - [x] Sub-task: Implement `Sidebar` with Mode Switcher buttons.
  - [x] Sub-task: Write unit tests for `Sidebar` navigation logic.
- [x] Task: Implement Mode Switching State a0edbe5
  - [x] Sub-task: Create `useAppStore` (Zustand) for managing active mode.
  - [x] Sub-task: Implement keyboard shortcuts (Cmd+1, Cmd+2) listener.
  - [x] Sub-task: Write integration test for shortcut -> mode change.- [x] Task: Add Framer Motion Transitions ccdd1b2
  - [x] Sub-task: Add `AnimatePresence` to Layout for mode transitions.
  - [x] Sub-task: Implement "Active Pill" animation in Sidebar.
- [ ] Task: Conductor - User Manual Verification 'Phase 1' (Protocol in workflow.md)

## Phase 2: Mode 1 - "Find a Sound" (Creative) [checkpoint: c84c9cd]

Implement the search-driven interface for plugin discovery.

- [x] Task: Implement Command Palette (cmdk) 3b5836f
  - [x] Sub-task: Install `cmdk`.
  - [x] Sub-task: Create `CommandPalette` component with custom "Glass" styling.
  - [x] Sub-task: Connect `CommandPalette` to plugin store search.
  - [x] Sub-task: Write tests for search input handling.- [x] Task: Implement Plugin Card Component 5ec21a3
  - [x] Sub-task: Create `PluginCard` with logo placeholder, name, vendor, and tags.
  - [x] Sub-task: Implement hover effects (scale + glow).
  - [x] Sub-task: Write snapshot tests for `PluginCard`.
- [x] Task: Implement Virtualized Grid 5ec21a3
  - [x] Sub-task: Install `@tanstack/react-virtual`.
  - [x] Sub-task: Create `PluginGrid` component handling dynamic window resizing.
  - [x] Sub-task: Integrate `PluginCard` into the grid.
- [x] Task: Conductor - User Manual Verification 'Phase 2' (Protocol in workflow.md)

## Phase 3: Mode 2 - "Maintenance" (Technical) [checkpoint: 1ae5cd2]

Implement the dashboard for system health and updates.

- [x] Task: Implement Dashboard Status Cards d1ed432

    - [x] Sub-task: Create `StatusCard` component (Icon + Metric + Label).

    - [x] Sub-task: Implement `DashboardHeader` grid layout.

- [x] Task: Implement Updates & Health Panels d1ed432

    - [x] Sub-task: Create `UpdateList` component using Radix Scroll Area.

    - [x] Sub-task: Create `HealthPanel` component for broken paths.

    - [x] Sub-task: Write tests for data rendering in lists.
- [x] Task: Conductor - User Manual Verification 'Phase 3' (Protocol in workflow.md)

## Phase 4: Data Integration & Polish

Ensure real data flows from the backend to the new UI.

- [x] Task: Update Plugin Data Schema d4acf6d

    - [x] Sub-task: Verify `Plugin` interface in `types.ts` matches PRD (added `logo`, `rating`, `tags`).

    - [x] Sub-task: Update SQLite schema to include new fields if missing.

- [x] Task: Connect Frontend to Main Process d4acf6d

    - [x] Sub-task: Ensure IPC channels for `getPlugins`, `scanPlugins` are hooked up to Zustand stores.

    - [x] Sub-task: Verify real-time updates from scanner appear in the UI.

- [x] Task: Final Polish & Accessibility d4acf6d

    - [x] Sub-task: Audit tab order and focus rings (Cyan-400).

    - [x] Sub-task: Verify `prefers-reduced-motion` behavior.- [ ] Task: Conductor - User Manual Verification 'Phase 4' (Protocol in workflow.md)
