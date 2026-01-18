# Implementation Plan - Library Enrichment & User Annotations

## Phase 1: Database & IPC Schema Updates
- [x] Task: Update SQLite Schema for Annotations bad5911
    - [x] Task: Write tests for database migrations (adding columns/tables for ratings, notes, tags, favorites). bad5911
    - [x] Task: Implement migration to add `rating` (INT), `notes` (TEXT), `is_favorite` (BOOLEAN) to `plugins` table. bad5911
    - [x] Task: Create `tags` table and `plugin_tags` junction table for the M:M relationship. bad5911
- [x] Task: Update Plugin CRUD for Annotations 2f04b06
    - [x] Task: Write tests for updating plugin annotations. 2f04b06
    - [x] Task: Implement `updatePluginAnnotations` in `DatabaseManager`. 2f04b06
    - [x] Task: Implement `getTags` and `addTag` logic in `DatabaseManager`. 2f04b06
- [x] Task: Extend IPC Layer eb21b0c
    - [x] Task: Define IPC channels: `db:update-plugin-annotations`, `db:get-tags`. eb21b0c
    - [x] Task: Implement Main process handlers for the new annotation logic. eb21b0c
- [x] Task: Conductor - User Manual Verification 'Phase 1: Database & IPC Schema Updates' (Protocol in workflow.md) [checkpoint: 5868fb7]

## Phase 2: Frontend - Detail Drawer & Components [checkpoint: b64588d]
- [x] Task: Implement Slide-over Detail Drawer 3cac5cd
- [x] Task: Build Annotation Components 629ac92
- [x] Task: Conductor - User Manual Verification 'Phase 2: Frontend - Detail Drawer & Components' (Protocol in workflow.md) [checkpoint: b64588d]

## Phase 3: Frontend - Tagging System & Integration [checkpoint: 909d324]
- [x] Task: Implement Hybrid Tagging Component 909d324
- [x] Task: Final Integration & Auto-save Logic 909d324
- [x] Task: Conductor - User Manual Verification 'Phase 3: Frontend - Tagging System & Integration' (Protocol in workflow.md) [checkpoint: 909d324]

## Phase 4: Manufacturer & Category Support
This phase adds the missing data fields and editing capabilities for manufacturers and categories.

- [ ] Task: Update DB Schema for Category
    - [ ] Task: Implement migration to add `category` (TEXT) to `plugins` table.
    - [ ] Task: Update `DatabaseManager` to persist `category` and updated `manufacturer`.
- [ ] Task: Implement Hybrid Manufacturer Input
    - [ ] Task: Create `ManufacturerInput` component using the same logic as tagging (suggestions + custom).
    - [ ] Task: Integrate `ManufacturerInput` into the Detail Drawer.
- [ ] Task: Implement Category Selection
    - [ ] Task: Create `CategorySelector` (Dropdown/Select with standard options: Instrument, Audio Effect, MIDI Effect, Utility).
    - [ ] Task: Integrate `CategorySelector` into the Detail Drawer.
- [ ] Task: Conductor - User Manual Verification 'Phase 4: Manufacturer & Category Support' (Protocol in workflow.md)

## Phase 5: Tag Filtering & Advanced UI
This phase focuses on the discovery and filtering of plugins using the enrichment data.

- [ ] Task: Implement Sidebar Tag Cloud/List
    - [ ] Task: Create a list of all unique tags in the Sidebar.
    - [ ] Task: Implement multi-select logic for tags in the store.
- [ ] Task: Implement Tag Filtering Logic
    - [ ] Task: Update `usePluginStore` to filter plugins based on selected tags.
    - [ ] Task: Update `PluginTable` to show tags for each plugin (optional/collapsed).
- [ ] Task: Conductor - User Manual Verification 'Phase 5: Tag Filtering & Advanced UI' (Protocol in workflow.md)
