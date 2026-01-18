# Specification: Universal Preset Management

## 1. Overview
This feature introduces a centralized system for managing plugin presets. It goes beyond simple file indexing by storing preset content and metadata directly in the application database. Users can scan both factory and user preset libraries, automatically extracting metadata from text-based formats (JSON, YAML, XML, Plist) to enable powerful cross-plugin searching and organization.

## 2. Functional Requirements

### 2.1 Preset Storage & Data Model
*   **Database Schema:** A new `presets` table linked to the `plugins` table.
*   **Metadata Fields:**
    *   **Identification:** Name, Plugin ID, Category (e.g., "Lead", "Pluck").
    *   **User Data:** Rating (1-5), Multi-line Notes/Description.
    *   **Taxonomy:** Tags (shared with the plugin tagging system).
    *   **Technical:** Author, Plugin Version (at time of creation), File Path (source).
*   **Content Storage:** Store the raw text/data content of the preset in the database to allow for content-based searching (where applicable).

### 2.2 Preset Scanning & Extraction
*   **Configurable Paths:** Users can define "Factory Library" and "User Library" paths per plugin or globally.
*   **Recursive Scanner:** An asynchronous service that crawls directories for known preset extensions.
*   **Format Parsers:** Initial support for extracting metadata from:
    *   **XML/Plist:** (e.g., Apple `.aupreset`, some VST3).
    *   **JSON/YAML:** (e.g., modern CLAP plugins, some VST3).
    *   **Plain Text:** (e.g., u-he, Vital, and other text-heavy formats).
*   **Heuristic Matching:** Attempt to match orphaned presets to plugins based on file naming or internal metadata keys.

### 2.3 User Interface (Integrated & Centralized)
*   **Detail Drawer Integration:** A "Presets" tab in the existing plugin Detail Drawer showing all presets associated with that specific plugin.
*   **Centralized Preset Browser:** A new standalone view (accessible via the Sidebar) providing a "bespoke spreadsheet" for presets across the entire library.
    *   **Search/Filter:** Filter by Tags, Categories, Ratings, or Plugin Manufacturer.
    *   **Batch Editing:** (Initial Phase) Allow tagging or rating multiple selected presets at once.

## 3. Non-Functional Requirements
*   **Asynchronous Processing:** Scanning and parsing must happen in the background to keep the UI responsive.
*   **Extensibility:** The parsing engine should be modular to allow adding new format support easily in the future.
*   **Performance:** SQL indexes must be created on preset names, tags, and plugin IDs to ensure sub-second search results in large libraries.

## 4. Out of Scope
*   **Binary Parsing:** Reverse-engineering complex binary formats (like encrypted `.fxp` or proprietary waves bundles) is not included in this phase.
*   **Direct Injection:** Real-time injection of preset data into a running DAW instance (focus is on management and annotation).
