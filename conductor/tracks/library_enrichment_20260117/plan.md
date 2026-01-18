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

## Phase 2: Frontend - Detail Drawer & Components
- [x] Task: Implement Slide-over Detail Drawer 3cac5cd
    - [x] Task: Write tests for the `DetailDrawer` component (visibility toggle, animation classes). 3cac5cd
    - [x] Task: Create `DetailDrawer` component using Tailwind transitions. 3cac5cd
    - [x] Task: Wire up selection state in Zustand store to open the drawer. 3cac5cd
- [x] Task: Build Annotation Components 629ac92
    - [x] Task: Write tests for `StarRating` component (interaction and display). 629ac92
    - [x] Task: Implement `StarRating` component. 629ac92
    - [x] Task: Implement `NoteEditor` (auto-saving textarea). 629ac92
    - [x] Task: Implement `FavoriteToggle` icon. 629ac92
- [ ] Task: Conductor - User Manual Verification 'Phase 2: Frontend - Detail Drawer & Components' (Protocol in workflow.md)

## Phase 3: Frontend - Tagging System & Integration
- [ ] Task: Implement Hybrid Tagging Component
    - [ ] Task: Write tests for the Tagging component (input, suggestions, tag removal).
    - [ ] Task: Implement tagging UI with an input field and suggestion dropdown.
    - [ ] Task: Integrate with `db:get-tags` for suggestions.
- [ ] Task: Final Integration & Auto-save Logic
    - [ ] Task: Write tests for the full annotation update flow (UI -> Store -> IPC -> DB).
    - [ ] Task: Implement debounced auto-save for notes and immediate save for ratings/favorites/tags.
    - [ ] Task: Update the main `PluginTable` to display ratings and favorite status badges.
- [ ] Task: Conductor - User Manual Verification 'Phase 3: Frontend - Tagging System & Integration' (Protocol in workflow.md)
