# Implementation Plan - Linux Wine & Yabridge Support

## Phase 1: Core Service & IPC (Main Process)
This phase focuses on the backend logic to interact with `yabridgectl`, ensuring the application can detect the tool, manage paths, and trigger synchronization safely.

- [ ] Task: Scaffold `YabridgeService` and Test Suite
    - [ ] Create `src/main/services/YabridgeService.ts`
    - [ ] Create `tests/main/services/YabridgeService.test.ts`
    - [ ] Implement `checkInstallation()` method to verify `yabridgectl` presence.
    - [ ] Implement `getStatus()` to parse current paths and state.
- [ ] Task: Implement Path Management Logic
    - [ ] Implement `addPath(path)` method (wrapper for `yabridgectl add`).
    - [ ] Implement `removePath(path)` method (wrapper for `yabridgectl rm`).
    - [ ] Ensure input validation to prevent command injection.
- [ ] Task: Implement Sync Logic
    - [ ] Implement `sync()` method (wrapper for `yabridgectl sync`).
    - [ ] Handle stdout/stderr to provide progress feedback.
- [ ] Task: Register IPC Handlers
    - [ ] Create IPC channels in `src/shared/types.ts` for Yabridge operations.
    - [ ] Register handlers in `src/main/index.ts` connecting to `YabridgeService`.
    - [ ] Expose methods via `preload/index.ts`.
- [ ] Task: Conductor - User Manual Verification 'Core Service & IPC' (Protocol in workflow.md)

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
