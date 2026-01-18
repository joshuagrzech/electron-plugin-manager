# Implementation Plan - Universal Preset Management

## Phase 1: Database & Backend Services
This phase establishes the foundation for preset storage and the scanning engine.

- [x] Task: Update Database Schema for Presets [c7e52ca]
- [x] Task: Scaffold `PresetService` and `PresetParser` [695c073]
    - [ ] Create `src/main/services/PresetService.ts` for directory crawling.
    - [ ] Implement `PresetParser` logic to detect and parse text-based formats (XML, JSON, YAML).
    - [ ] Write unit tests for parsing sample preset files.
- [x] Task: Implement Preset Persistence Logic [c1f85c4]
- [x] Task: Register IPC Handlers for Presets [c393ad3]
- [~] Task: Conductor - User Manual Verification 'Database & Backend Services' (Protocol in workflow.md)

## Phase 2: Preset Store & Integration (Frontend)
This phase connects the backend to the UI and updates the application state.

- [ ] Task: Create `usePresetStore`
    - [ ] Define state for the preset list, current scanning status, and search filters.
    - [ ] Implement actions for loading, updating, and triggering scans.
- [ ] Task: Update Sidebar Navigation
    - [ ] Add "Presets" icon/link to the Sidebar.
    - [ ] Create a routing mechanism (or simple state toggle) to switch between Plugin and Preset views.
- [ ] Task: Conductor - User Manual Verification 'Preset Store & Integration' (Protocol in workflow.md)

## Phase 3: UI Implementation
This phase builds the interactive components for managing presets.

- [ ] Task: Implement Presets Tab in Detail Drawer
    - [ ] Update `DetailDrawer` to include a tabbed interface (Info / Presets).
    - [ ] Create `PresetList` component for the drawer.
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
