# Implementation Plan - Track: Align Application Core with Context-Driven Modes PRD

## Phase 1: Design System & Core Layout
Establish the "Glass Rack" visual identity and the main application shell.

- [ ] Task: Configure Tailwind CSS Colors & Fonts
    - [ ] Sub-task: Update `tailwind.config.js` with PRD color palette (Slate, Cyan, Amber, Emerald, Rose).
    - [ ] Sub-task: Configure Inter font family.
    - [ ] Sub-task: Create a visual test page to verify the palette.
- [ ] Task: Implement Global Layout Shell
    - [ ] Sub-task: Create `MainLayout` component with background layers (Slate-950).
    - [ ] Sub-task: Implement `Sidebar` with Mode Switcher buttons.
    - [ ] Sub-task: Write unit tests for `Sidebar` navigation logic.
- [ ] Task: Implement Mode Switching State
    - [ ] Sub-task: Create `useAppStore` (Zustand) for managing active mode.
    - [ ] Sub-task: Implement keyboard shortcuts (Cmd+1, Cmd+2) listener.
    - [ ] Sub-task: Write integration test for shortcut -> mode change.
- [ ] Task: Add Framer Motion Transitions
    - [ ] Sub-task: Add `AnimatePresence` to Layout for mode transitions.
    - [ ] Sub-task: Implement "Active Pill" animation in Sidebar.
- [ ] Task: Conductor - User Manual Verification 'Phase 1' (Protocol in workflow.md)

## Phase 2: Mode 1 - "Find a Sound" (Creative)
Implement the search-driven interface for plugin discovery.

- [ ] Task: Implement Command Palette (cmdk)
    - [ ] Sub-task: Install `cmdk`.
    - [ ] Sub-task: Create `CommandPalette` component with custom "Glass" styling.
    - [ ] Sub-task: Connect `CommandPalette` to plugin store search.
    - [ ] Sub-task: Write tests for search input handling.
- [ ] Task: Implement Plugin Card Component
    - [ ] Sub-task: Create `PluginCard` with logo placeholder, name, vendor, and tags.
    - [ ] Sub-task: Implement hover effects (scale + glow).
    - [ ] Sub-task: Write snapshot tests for `PluginCard`.
- [ ] Task: Implement Virtualized Grid
    - [ ] Sub-task: Install `@tanstack/react-virtual`.
    - [ ] Sub-task: Create `PluginGrid` component handling dynamic window resizing.
    - [ ] Sub-task: Integrate `PluginCard` into the grid.
- [ ] Task: Conductor - User Manual Verification 'Phase 2' (Protocol in workflow.md)

## Phase 3: Mode 2 - "Maintenance" (Technical)
Implement the dashboard for system health and updates.

- [ ] Task: Implement Dashboard Status Cards
    - [ ] Sub-task: Create `StatusCard` component (Icon + Metric + Label).
    - [ ] Sub-task: Implement `DashboardHeader` grid layout.
- [ ] Task: Implement Updates & Health Panels
    - [ ] Sub-task: Create `UpdateList` component using Radix Scroll Area.
    - [ ] Sub-task: Create `HealthPanel` component for broken paths.
    - [ ] Sub-task: Write tests for data rendering in lists.
- [ ] Task: Conductor - User Manual Verification 'Phase 3' (Protocol in workflow.md)

## Phase 4: Data Integration & Polish
Ensure real data flows from the backend to the new UI.

- [ ] Task: Update Plugin Data Schema
    - [ ] Sub-task: Verify `Plugin` interface in `types.ts` matches PRD (added `logo`, `rating`, `tags`).
    - [ ] Sub-task: Update SQLite schema to include new fields if missing.
- [ ] Task: Connect Frontend to Main Process
    - [ ] Sub-task: Ensure IPC channels for `getPlugins`, `scanPlugins` are hooked up to Zustand stores.
    - [ ] Sub-task: Verify real-time updates from scanner appear in the UI.
- [ ] Task: Final Polish & Accessibility
    - [ ] Sub-task: Audit tab order and focus rings (Cyan-400).
    - [ ] Sub-task: Verify `prefers-reduced-motion` behavior.
- [ ] Task: Conductor - User Manual Verification 'Phase 4' (Protocol in workflow.md)
