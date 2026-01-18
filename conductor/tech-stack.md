# Technology Stack

## 1. Frontend Framework
*   **React:** Chosen for its component-based architecture and robust ecosystem, making it ideal for managing the complex, interactive UI of a plugin manager.

## 2. Styling
*   **Tailwind CSS:** Selected for its utility-first approach, enabling rapid implementation of the custom "Dark & Studio-Pro" aesthetic and efficient dark mode management.

## 3. State Management
*   **Zustand:** Utilized for its minimalist, hook-based API, providing a lightweight yet powerful solution for managing global application state (plugin libraries, filters, etc.) without excessive boilerplate.

## 4. Backend & Persistence (Electron Main Process)
*   **Electron IPC + SQLite (better-sqlite3):**
    *   **Electron IPC:** For secure communication between the UI (Renderer) and system operations (Main).
    *   **SQLite:** A robust, serverless SQL engine to performantly store and query large datasets of plugins, presets, and tags. `better-sqlite3` is chosen for its synchronous API and speed.

## 5. Linux-Specific Integrations
*   **Yabridge (yabridgectl):** Used to bridge Windows VST plugins to Linux. The application interacts with `yabridgectl` via shell commands to manage search paths and trigger synchronization.
