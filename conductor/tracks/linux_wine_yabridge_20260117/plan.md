# Implementation Plan - Linux Wine & Yabridge Support

## Phase 1: Core Service & IPC (Main Process) [checkpoint: f9bd3f8]
This phase focuses on the backend logic to interact with `yabridgectl`, ensuring the application can detect the tool, manage paths, and trigger synchronization safely.

- [x] Task: Scaffold `YabridgeService` and Test Suite [ec32bf0]
- [x] Task: Implement Path Management Logic [127b370]
- [x] Task: Implement Sync Logic [34bfcb3]
- [x] Task: Register IPC Handlers [f37b58c]
- [x] Task: Conductor - User Manual Verification 'Core Service & IPC' (Protocol in workflow.md) [checkpoint: f9bd3f8]

## Phase 2: State & Data Model (Frontend) [checkpoint: fa459a0]
This phase updates the frontend store to handle the new data structures for bridged plugins and Yabridge configuration.

- [x] Task: Update `usePluginStore` or Create `useYabridgeStore` [38f6a83]
- [x] Task: Enhance Plugin Data Model [updated]
- [x] Task: Conductor - User Manual Verification 'State & Data Model' (Protocol in workflow.md) [checkpoint: fa459a0]

## Phase 3: UI Implementation (Renderer) [checkpoint: eda9566]
This phase implements the user interface components for managing Wine paths and viewing bridged plugins.

- [x] Task: Create `YabridgeSettings` Component [17196fb]
- [x] Task: Update `PluginTable` for Bridged Plugins [05d42a5]
- [x] Task: Implement Filtering Logic [7bd529e]
- [x] Task: Conductor - User Manual Verification 'UI Implementation' (Protocol in workflow.md) [checkpoint: eda9566]

## Phase 4: Integration & Polish
This phase ensures the feature works end-to-end and handles edge cases gracefully.

- [ ] Task: Platform Guarding
    - [ ] Ensure `YabridgeSettings` is only visible/accessible on Linux.
    - [ ] specific logic to hide/show UI elements based on `window.electron.platform`.
- [ ] Task: Error Handling & Empty States
    - [ ] Handle case where `yabridgectl` is missing (show guide/link).
    - [ ] Handle sync failures gracefully in the UI.
- [ ] Task: Conductor - User Manual Verification 'Integration & Polish' (Protocol in workflow.md)
