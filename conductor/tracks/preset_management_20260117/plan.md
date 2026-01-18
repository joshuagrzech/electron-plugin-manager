# Implementation Plan - Universal Preset Management

## Phase 1: Database & Backend Services [checkpoint: 2e53cd2]
This phase establishes the foundation for preset storage and the scanning engine.

- [x] Task: Update Database Schema for Presets [c7e52ca]
- [x] Task: Scaffold `PresetService` and `PresetParser` [695c073]
- [x] Task: Implement Preset Persistence Logic [c1f85c4]
- [x] Task: Register IPC Handlers for Presets [c393ad3]
- [x] Task: Update Schema for Factory/User Paths (Migration V6) [028148d]
- [x] Task: Implement Universal Recursive Scanner [028148d]
- [ ] Task: Migration V7 - Support Multiple User Preset Paths [updated]
- [ ] Task: Migration V8 - Preset Annotations & Plugin Associations
    - [ ] Create `plugin_presets` junction table.
    - [ ] Add `is_favorite` to `presets` table.
    - [ ] Add `db:get-all-preset-tags` and `db:update-preset-annotations` IPC handlers.
- [ ] Task: Conductor - User Manual Verification 'Database & Backend Services' (Protocol in workflow.md)

## Phase 2: Preset Store & Integration (Frontend) [checkpoint: 99b5377]
This phase connects the backend to the UI and updates the application state.

- [x] Task: Create `usePresetStore` [bf93e86]
- [x] Task: Update Sidebar Navigation [91289b5]
- [ ] Task: Implement Preset Annotation Actions
    - [ ] Add rating, favoriting, and tagging actions to `usePresetStore`.
- [ ] Task: Implement Plugin Association Actions
    - [ ] Add `associatePluginWithPreset` and `disassociatePluginWithPreset` to the store.
- [ ] Task: Conductor - User Manual Verification 'Preset Store & Integration' (Protocol in workflow.md)

## Phase 3: UI Implementation
This phase builds the interactive components for managing presets.

- [ ] Task: Implement Preset Item Annotations
    - [ ] Add `StarRating`, `FavoriteToggle`, and `TaggingSystem` to each preset item in the list.
- [ ] Task: Build Centralized Preset Browser
    - [ ] Create a table-based view for presets.
    - [ ] Add "Associated Plugins" column with ability to add/remove links.
- [ ] Task: Build Hierarchical Preset AccordionGroup
- [ ] Task: Conductor - User Manual Verification 'UI Implementation' (Protocol in workflow.md)

## Phase 4: Preset File Management
This phase adds physical file operations and format duplication.

- [ ] Task: Implement File Move Logic
    - [ ] Add `presets:move` IPC handler.
    - [ ] Update `DatabaseManager` to handle path updates after a move.
- [ ] Task: Implement Format Duplication (Conversion)
    - [ ] Add `presets:duplicate` IPC handler.
    - [ ] Implement file copying logic with new extension.
- [ ] Task: Add Move/Duplicate UI
    - [ ] Add buttons to `PresetItem` and `PresetBrowser`.
    - [ ] Implement folder selection for moving.
- [ ] Task: Conductor - User Manual Verification 'Preset File Management' (Protocol in workflow.md)

## Phase 5: Bulk Operations & Final Polish
This phase adds the ability to scan the entire library and ensures all settings are persistent.

- [ ] Task: Implement Bulk Preset Scanning
    - [ ] Add `presets:scan-all` IPC handler.
    - [ ] Iterate through all plugins and scan their configured paths.
- [ ] Task: Add Bulk Scan UI
    - [ ] Add "Scan All Presets" button to the main Library header.
    - [ ] Implement progress feedback for the bulk operation.
- [ ] Task: Implement Manual Preset Creation
    - [ ] Add `presets:create-manual` IPC handler.
    - [ ] Add "Add Preset" button to the plugin Presets tab.
- [ ] Task: Conductor - User Manual Verification 'Bulk Operations & Final Polish' (Protocol in workflow.md)


## Phase 4: Polish & Performance
- [ ] Task: Debounced Search & Optimization
    - [ ] Ensure full-text search across preset names and notes is performant.
- [ ] Task: Empty States & Error Handling
    - [ ] Handle missing library paths or invalid preset files gracefully.
- [ ] Task: Conductor - User Manual Verification 'Polish & Performance' (Protocol in workflow.md)
