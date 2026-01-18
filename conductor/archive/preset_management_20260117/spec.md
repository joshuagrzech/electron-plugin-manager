# Specification: Universal Preset Management

## 1. Overview
This feature introduces a centralized system for managing plugin presets. It goes beyond simple file indexing by storing preset content and metadata directly in the application database. Users can scan both factory and user preset libraries, automatically extracting metadata from text-based formats (JSON, YAML, XML, Plist) to enable powerful cross-plugin searching and organization.

## 2. Functional Requirements

### 2.1 Preset Storage & Data Model
*   **Database Schema:** 
    *   New `presets` table.
    *   `plugin_presets` junction table to support **Many-to-Many** relationships between plugins and presets.
    *   `preset_tags` table for preset-specific taxonomy.
*   **Metadata Fields:**
    *   **Identification:** Name, Category, Parent Folder.
    *   **User Data:** Rating (1-5), Multi-line Notes/Description, **Favorite** status.
    *   **Taxonomy:** **Preset-specific Tags** (distinct from plugin tags).
    *   **Technical:** Author, Plugin Version, File Path (source).
*   **Content Storage:** Store the raw text/data content of the preset in the database if it is a known text-based format.

### 2.2 Preset Scanning & Extraction
*   **Auto-Association:** Presets found during a plugin-specific scan are automatically associated with that plugin in the `plugin_presets` table.
*   **Multi-Association:** Users can manually associate a single preset with multiple plugins.
*   **Manual Creation:** Users can manually create a new preset entry for a plugin. This will create a new file in the plugin's configured User Library and index it in the database.
*   **Sync Logic (Rescan):** Rescanning a directory will synchronize the database. Removing a file from disk removes the `presets` record and all its associations.
*   **File Management:**
    -   **Move to Folder:** Users can move preset files to different subdirectories within their library roots. The system will perform the physical file move and update the database accordingly.
    -   **Format Duplication:** Users can "convert" a preset by creating a copy with a different file extension. The content is copied as-is, and the new file is automatically indexed.

### 2.3 User Interface (Integrated & Centralized)
*   **Detail Drawer Integration:** 
    *   Associated presets appear in the "Presets" tab.
    *   Presets can be rated, favorited, and tagged directly within the list.
*   **Centralized Preset Browser:** 
    *   Standalone view providing a cross-plugin browser.
    *   **Association Manager:** UI to see linked plugins and search/add more plugin associations for a selected preset.

## 3. Non-Functional Requirements
*   **Asynchronous Processing:** Scanning and parsing must happen in the background to keep the UI responsive.
*   **Extensibility:** The parsing engine should be modular to allow adding new format support easily in the future.
*   **Performance:** SQL indexes must be created on preset names, tags, and plugin IDs to ensure sub-second search results in large libraries.

## 4. Out of Scope
*   **Binary Parsing:** Reverse-engineering complex binary formats (like encrypted `.fxp` or proprietary waves bundles) is not included in this phase.
*   **Direct Injection:** Real-time injection of preset data into a running DAW instance (focus is on management and annotation).
