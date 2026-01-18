# Implementation Plan - Linux Wine & Yabridge Support

## Phase 1: Core Service & IPC (Main Process) [checkpoint: f9bd3f8]
This phase focuses on the backend logic to interact with `yabridgectl`, ensuring the application can detect the tool, manage paths, and trigger synchronization safely.

- [x] Task: Scaffold `YabridgeService` and Test Suite [ec32bf0]
- [x] Task: Implement Path Management Logic [127b370]
- [x] Task: Implement Sync Logic [34bfcb3]
- [x] Task: Register IPC Handlers [f37b58c]
- [x] Task: Conductor - User Manual Verification 'Core Service & IPC' (Protocol in workflow.md) [checkpoint: f9bd3f8]

## Phase 2: State & Data Model (Frontend)
This phase updates the frontend store to handle the new data structures for bridged plugins and Yabridge configuration.

- [ ] Task: Update `usePluginStore` or Create `useYabridgeStore`
    - [ ] Define state interface for Yabridge status (installed, paths, syncStatus).
    - [ ] Create actions to fetch status and trigger sync via IPC.
- [ ] Task: Enhance Plugin Data Model
    - [ ] Update `Plugin` type definition to include optional `isBridged` (boolean) or `format` variants.
    - [ ] Update mock data generation to include bridged plugin examples for testing.
- [ ] Task: Conductor - User Manual Verification 'State & Data Model' (Protocol in workflow.md)

## Phase 3: UI Implementation (Renderer)
This phase implements the user interface components for managing Wine paths and viewing bridged plugins.

- [ ] Task: Create `YabridgeSettings` Component
    - [ ] Design a settings panel section for "Linux / Yabridge".
    - [ ] Implement list view of current monitored paths.
    - [ ] Implement "Add Path" form/button with directory picker.
    - [ ] Implement "Sync" button with loading state/log output.
- [ ] Task: Update `PluginTable` for Bridged Plugins
    - [ ] Create a `BridgeIcon` or badge component.
    - [ ] Modify `PluginTable` rows to render this icon if `plugin.isBridged` is true.
- [ ] Task: Implement Filtering Logic
    - [ ] Update the sidebar filter to include a "Bridged" category or toggle.
    - [ ] Connect filter UI to the store's filtering logic.
- [ ] Task: Conductor - User Manual Verification 'UI Implementation' (Protocol in workflow.md)

## Phase 4: Integration & Polish
This phase ensures the feature works end-to-end and handles edge cases gracefully.

- [ ] Task: Platform Guarding
    - [ ] Ensure `YabridgeSettings` is only visible/accessible on Linux.
    - [ ] specific logic to hide/show UI elements based on `window.electron.platform`.
- [ ] Task: Error Handling & Empty States
    - [ ] Handle case where `yabridgectl` is missing (show guide/link).
    - [ ] Handle sync failures gracefully in the UI.
- [ ] Task: Conductor - User Manual Verification 'Integration & Polish' (Protocol in workflow.md)
