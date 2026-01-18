# Specification: Universal Preset Management

## 1. Overview
This feature introduces a centralized system for managing plugin presets. It goes beyond simple file indexing by storing preset content and metadata directly in the application database. Users can scan both factory and user preset libraries, automatically extracting metadata from text-based formats (JSON, YAML, XML, Plist) to enable powerful cross-plugin searching and organization.

## 2. Functional Requirements

### 2.1 Preset Storage & Data Model
*   **Database Schema:** 
    *   New `presets` table linked to the `plugins` table.
    *   The `plugins` table will be updated to include `factory_preset_path` and `user_preset_path`.
*   **Metadata Fields:**
    *   **Identification:** Name, Plugin ID, Category, Parent Folder (relative to root scan path).
    *   **User Data:** Rating (1-5), Multi-line Notes/Description.
    *   **Taxonomy:** Tags (shared with the plugin tagging system).
    *   **Technical:** Author, Plugin Version (at time of creation), File Path (source).
*   **Content Storage:** Store the raw text/data content of the preset in the database if it is a known text-based format.

### 2.2 Preset Scanning & Extraction
*   **Dual Paths:** Support for optional `Factory Library` and `User Library` paths per plugin.
*   **Universal Indexing:** The scanner will index **all files** found in the target directories, regardless of extension.
*   **Recursive Hierarchy:** The scan will be fully recursive and preserve the directory structure. Folder names will be stored to allow for hierarchical rendering.
*   **Selective Analysis:** Metadata extraction will only trigger for known formats (JSON, XML, YAML, Plist). For all other files, the user can manually enter metadata.

### 2.3 User Interface (Integrated & Centralized)
*   **Detail Drawer Integration:** 
    *   A "Presets" tab in the Detail Drawer.
    *   **Accordion View:** Presets are rendered in a nested accordion view based on their folder structure.
    *   **Location Config:** Inputs to set the Factory and User preset paths for the selected plugin.
*   **Centralized Preset Browser:** A standalone view providing a cross-plugin "bespoke spreadsheet" for presets.

## 3. Non-Functional Requirements
*   **Asynchronous Processing:** Scanning and parsing must happen in the background to keep the UI responsive.
*   **Extensibility:** The parsing engine should be modular to allow adding new format support easily in the future.
*   **Performance:** SQL indexes must be created on preset names, tags, and plugin IDs to ensure sub-second search results in large libraries.

## 4. Out of Scope
*   **Binary Parsing:** Reverse-engineering complex binary formats (like encrypted `.fxp` or proprietary waves bundles) is not included in this phase.
*   **Direct Injection:** Real-time injection of preset data into a running DAW instance (focus is on management and annotation).
