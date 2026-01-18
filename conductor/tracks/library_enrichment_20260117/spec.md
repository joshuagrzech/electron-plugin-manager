# Specification - Library Enrichment & User Annotations

## Overview
Transform the plugin library from a static list into an interactive management tool. Users will be able to select plugins to view and edit personal annotations, helping them organize and retrieve tools more effectively during creative sessions.

## Functional Requirements
- **Detail View Drawer:** Implement a slide-over panel that appears from the right when a plugin is selected in the main table.
- **Star Ratings:** Add a 5-star rating component to the detail view and display the rating in the main plugin table.
- **Custom Notes:** Provide a multi-line text area for users to save usage tips and personal observations per plugin.
- **Hybrid Tagging System:** 
    - Users can add multiple tags to a plugin.
    - As users type, the system suggests existing tags to maintain consistency.
    - Pressing Enter creates a new tag if it doesn't exist.
- **Favorites:** A simple toggle (heart/star icon) to mark "top-tier" plugins for quick filtering.
- **Tag Filtering:** 
    - Implement a way to view all unique tags in the library.
    - Allow users to filter the plugin table by one or more selected tags.
- **Editable Manufacturer:** 
    - Change the Manufacturer field in the Detail View from static text to a hybrid input (similar to tagging).
    - Provide suggestions from existing manufacturers in the database.
- **Plugin Category:**
    - Each plugin must have a "Category" field (e.g., Instrument, Audio Effect, MIDI Effect, Utility).
    - Provide a predefined list of standard categories but allow custom ones if needed.
- **Persistence:** All annotations (ratings, notes, tags, favorites, manufacturer, category) must be saved to the SQLite database via IPC.

## Non-Functional Requirements
- **Responsive Animations:** The detail drawer should open and close with a smooth CSS transition (Tailwind `transition-transform`).
- **Data Integrity:** Changes should auto-save or provide a clear "Save" mechanism to prevent data loss.
- **UI Consistency:** Follow the "Dark & Studio-Pro" aesthetic established in the core foundation.

## Acceptance Criteria
- [ ] Clicking a plugin row opens the Detail Drawer.
- [ ] Users can toggle "Favorite" status, and the change is reflected in both the Drawer and the Table.
- [ ] Users can assign a 1-5 star rating.
- [ ] Users can enter and save long-form text notes.
- [ ] Users can add tags; the system provides suggestions from the pool of existing tags.
- [ ] Users can filter the library by selecting tags.
- [ ] Users can edit the Manufacturer name; the system suggests existing manufacturers.
- [ ] Users can set a Category for each plugin.
- [ ] Closing and reopening the app preserves all user annotations.

## Out of Scope
- Bulk editing of multiple plugins at once.
- Attaching external files or screenshots (planned for a future track).
