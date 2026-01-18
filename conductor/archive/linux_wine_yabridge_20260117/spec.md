# Specification: Linux Wine & Yabridge Support

## 1. Overview
This feature introduces comprehensive support for managing Windows VST plugins on Linux systems using `yabridge`. It aims to provide a GUI wrapper around `yabridgectl`, allowing users to configure search paths and synchronize bridges without leaving the application. Bridged plugins will be integrated into the main library but visually distinguished from native Linux plugins.

## 2. Functional Requirements

### 2.1 Path Management (Hybrid)
*   **Auto-Detection:** The application must automatically detect and suggest common VST/Wine paths (e.g., `~/.wine/drive_c/Program Files/VSTPlugins`, `~/.vst`, `~/.vst3`).
*   **Custom Paths:** Users must be able to manually add and remove custom directories to be scanned for Windows plugins.
*   **Persistence:** These paths must be stored in the application's database or configuration settings.

### 2.2 Yabridge Integration (Active Management)
*   **Dependency Check:** The app must verify if `yabridge` and `yabridgectl` are installed on the system. If missing, it should display a helpful error or guide.
*   **Add Path:** A UI action to add a selected directory to the `yabridgectl` configuration (wrapper for `yabridgectl add <path>`).
*   **Sync Bridges:** A prominent "Sync" button that triggers `yabridgectl sync`, updating the bridge files for new or removed plugins.
*   **Status Feedback:** Real-time feedback on the sync process (success, failure, logs) displayed within the app.

### 2.3 Library Presentation
*   **Unified Table:** Bridged plugins appear in the main "All Plugins" table alongside native ones.
*   **Visual Distinction:** A specific icon (e.g., Wine glass or Bridge symbol) or tag ("Bridged") must be displayed next to these plugins to identify their nature.
*   **Filtering:** A filter option to show "All", "Native Only", or "Bridged Only".

## 3. Non-Functional Requirements
*   **Linux Only:** This feature module must only be active/visible when running on the Linux platform.
*   **Performance:** The `sync` operation should run asynchronously to avoid freezing the UI.
*   **Safety:** The app should validate paths before passing them to the shell to prevent command injection or errors.

## 4. Out of Scope
*   **Windows Installers:** The application will **not** handle the execution of `.exe` or `.msi` installers. Users are expected to install Windows plugins via standard Wine commands or external tools.
*   **Wine Configuration:** Managing `winecfg` or Wine prefixes (beyond simple path selection) is out of scope.
