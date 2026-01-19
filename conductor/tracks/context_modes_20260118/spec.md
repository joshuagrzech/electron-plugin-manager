# Track Specification: Align Application Core with Context-Driven Modes PRD

## Overview
This track focuses on transforming the current application scaffolding into the context-driven "Plugin Assistant" defined in the PRD. The primary goals are to implement the "Glass Rack" design system, the global mode switching mechanism, and the first two core modes: "Find a Sound" and "Maintenance".

## Goals
1.  **Design System Implementation:** Establish the "Glass Rack" aesthetic using Tailwind CSS and Radix UI.
2.  **Core Navigation:** Implement the sidebar mode switcher with fluid Framer Motion animations.
3.  **"Find a Sound" Mode:** Build the creative search interface with Command Palette (cmdk) and virtualized plugin grid.
4.  **"Maintenance" Mode:** Build the technical dashboard for updates and system health.
5.  **Backend Integration:** Ensure the existing SQLite database and scanner services support the new frontend requirements.

## Key Features

### 1. Visual Design ("The Glass Rack")
-   **Colors:** Slate-950 background, Slate-900 panels, Cyan-400 accents.
-   **Typography:** Inter font family.
-   **Components:** Custom shadcn/ui components styled to match the PRD.

### 2. Mode Switcher
-   **Sidebar:** Left-aligned, translucent sidebar.
-   **Animation:** `layoutId` transitions for the active state pill.
-   **Shortcuts:** `Cmd/Ctrl + 1/2` to switch modes.

### 3. Mode 1: "Find a Sound"
-   **Command Palette:** Centralized search using `cmdk`.
-   **Results Grid:** Virtualized grid (TanStack Virtual) for performance with >500 plugins.
-   **Cards:** Hardware-inspired plugin cards with hover effects and blurred logo backgrounds.

### 4. Mode 2: "Maintenance"
-   **Dashboard:** Status cards for Total Plugins, Updates, Broken Paths.
-   **Panels:** List views for Updates and Health checks.

## Technical Requirements
-   **Framework:** React 19, Electron, TypeScript.
-   **Styling:** Tailwind CSS, Framer Motion.
-   **State:** Zustand for global mode state and plugin data.
-   **Database:** Update schema if necessary to support detailed metadata (tags, ratings).

## Non-Functional Requirements
-   **Performance:** Mode switching < 300ms.
-   **Accessibility:** Keyboard navigation for all interactive elements.
