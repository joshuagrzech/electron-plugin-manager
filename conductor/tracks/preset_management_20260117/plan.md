# Implementation Plan - Universal Preset Management

## Phase 1: Database & Backend Services [checkpoint: 2e53cd2]
This phase establishes the foundation for preset storage and the scanning engine.

- [x] Task: Update Database Schema for Presets [c7e52ca]
- [x] Task: Scaffold `PresetService` and `PresetParser` [695c073]
- [x] Task: Implement Preset Persistence Logic [c1f85c4]
- [x] Task: Register IPC Handlers for Presets [c393ad3]
- [x] Task: Update Schema for Factory/User Paths (Migration V6) [028148d]
- [x] Task: Implement Universal Recursive Scanner [028148d]
- [x] Task: Conductor - User Manual Verification 'Database & Backend Services' (Protocol in workflow.md) [checkpoint: 2e53cd2]

## Phase 2: Preset Store & Integration (Frontend) [checkpoint: 99b5377]
This phase connects the backend to the UI and updates the application state.

- [x] Task: Create `usePresetStore` [bf93e86]
- [x] Task: Update Sidebar Navigation [91289b5]
- [~] Task: Update Plugin State for Preset Paths
    - [ ] Update `Plugin` type and store actions to handle factory/user path setting.
- [ ] Task: Conductor - User Manual Verification 'Preset Store & Integration' (Protocol in workflow.md)

## Phase 3: UI Implementation
This phase builds the interactive components for managing presets.

- [ ] Task: Implement Path Configuration in Drawer
    - [ ] Add directory pickers for Factory and User preset locations in the Info tab.
- [ ] Task: Build Hierarchical Preset Accordion
    - [ ] Create a nested `PresetAccordion` component.
    - [ ] Render presets grouped by their `folder_path`.
- [ ] Task: Build Centralized Preset Browser
    - [ ] Create a table-based view for presets similar to `PluginTable`.
    - [ ] Implement sorting and filtering UI components.
- [ ] Task: Implement Preset Editing Components
    - [ ] Reuse existing `StarRating`, `NoteEditor`, and `TaggingSystem` for preset metadata.
- [ ] Task: Conductor - User Manual Verification 'UI Implementation' (Protocol in workflow.md)

## Phase 4: Polish & Performance
- [ ] Task: Debounced Search & Optimization
    - [ ] Ensure full-text search across preset names and notes is performant.
- [ ] Task: Empty States & Error Handling
    - [ ] Handle missing library paths or invalid preset files gracefully.
- [ ] Task: Conductor - User Manual Verification 'Polish & Performance' (Protocol in workflow.md)
