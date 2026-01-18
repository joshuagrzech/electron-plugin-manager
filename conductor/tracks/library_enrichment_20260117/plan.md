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

## Phase 4: Manufacturer & Category Support [checkpoint: 7c888e1]
- [x] Task: Update DB Schema for Category 7c888e1
- [x] Task: Implement Hybrid Manufacturer Input 7c888e1
- [x] Task: Implement Category Selection 7c888e1
- [x] Task: Conductor - User Manual Verification 'Phase 4: Manufacturer & Category Support' (Protocol in workflow.md) [checkpoint: 7c888e1]

## Phase 5: Tag Filtering & Advanced UI [checkpoint: ac1f2c7]
- [x] Task: Implement Sidebar Tag Cloud/List ac1f2c7
- [x] Task: Implement Tag Filtering Logic ac1f2c7
- [x] Task: Conductor - User Manual Verification 'Phase 5: Tag Filtering & Advanced UI' (Protocol in workflow.md) [checkpoint: ac1f2c7]

## Phase 6: Advanced Filtering & Global Actions
This phase adds more control over metadata and discovery.

- [ ] Task: Global Tag Deletion
    - [ ] Task: Add `deleteTagGlobal` to `DatabaseManager` and update IPC.
    - [ ] Task: Add store action and Sidebar UI for global deletion.
- [ ] Task: Category Filtering
    - [ ] Task: Update store and Sidebar UI to support multi-category filtering.
    - [ ] Task: Update `App.tsx` filter logic.
- [ ] Task: Conductor - User Manual Verification 'Phase 6: Advanced Filtering & Global Actions' (Protocol in workflow.md)
