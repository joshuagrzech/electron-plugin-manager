# Specification: UI Responsiveness Fix

## 1. Overview
The current application UI is constrained to the center of the window and does not adapt to the full viewport size. This task aims to refactor the CSS and layout components to ensure the application occupies 100% of the available window width and height, providing a proper desktop application experience.

## 2. Functional Requirements
*   **Full Width/Height:** The root container and main layout must expand to fill 100% of the browser window (Electron viewport).
*   **Removal of Centering:** The existing CSS that centers the `#root` element or body content must be removed.
*   **Responsive Resizing:** All child components (Sidebar, PluginTable) must resize appropriately as the window is resized.
*   **Minimum Size:** The application window should have a minimum enforced size (e.g., 800x600) to ensure usability.

## 3. Non-Functional Requirements
*   **Tailwind:** Use Tailwind CSS utility classes for layout definitions where possible, replacing custom CSS in `main.css`.
*   **No Regression:** Ensure the sidebar and main content areas maintain their relative proportions.
