# Electron Plugin Manager - GEMINI Context

## Project Overview
This project is a modern Electron application designed for hobbyist musicians and home studio owners to manage their music production plugin libraries (VST, AU, VST3, CLAP). It aims to provide a "bespoke spreadsheet-like" interface for organizing, installing, and annotating audio plugins.

## Technology Stack
*   **Runtime:** Electron (Main Process) + Node.js
*   **Frontend:** React, Tailwind CSS (Dark & Studio-Pro aesthetic)
*   **State Management:** Zustand
*   **Database:** SQLite (via `better-sqlite3`) for persistent storage of plugin metadata, presets, and tags.
*   **Language:** TypeScript
*   **Communication:** Electron IPC (Inter-Process Communication)

## Current Status
**Phase:** Scaffolding / Early Development
The project is currently in the setup phase. No source code has been implemented yet. The focus is on initializing the project structure, configuring tools, and establishing the core foundation.

## Key Documentation (Conductor)
The `conductor/` directory contains the source of truth for this project.
*   **`conductor/product.md`**: Product definition, target audience, and core capabilities.
*   **`conductor/tech-stack.md`**: Definitive list of chosen technologies.
*   **`conductor/workflow.md`**: Strict guidelines for development, testing, and verifying changes.
*   **`conductor/tracks/core_foundation_20260116/plan.md`**: The active task list and implementation plan. **This is the primary driver for daily work.**

## Development Workflow & Mandates
**CRITICAL:** This project follows a strict workflow protocol defined in `conductor/workflow.md`.

1.  **Plan-Driven:** Work MUST track against `conductor/tracks/core_foundation_20260116/plan.md`.
    *   Select a task -> Mark as `[~]` (In Progress) -> Implement -> Mark as `[x]` (Done) with commit hash.
2.  **Test-Driven Development (TDD):**
    *   **Red:** Write failing tests first.
    *   **Green:** Write code to pass tests.
    *   **Refactor:** Clean up code while keeping tests green.
    *   **Coverage:** Aim for >80% code coverage.
3.  **Verification:**
    *   Each phase concludes with a mandatory "User Manual Verification" step involving specific protocols (see `workflow.md`).
4.  **Commit Protocol:**
    *   Commits must follow the `<type>(<scope>): <description>` format.
    *   Completed tasks require a `git note` summary attached to the commit.
5.  **Safety:**
    *   Prefer non-interactive commands.
    *   Always verify changes with existing tests before considering a task done.

## Important Commands (Anticipated)
*   `npm run dev`: Start the development server (Frontend + Electron).
*   `npm test`: Run the test suite.
*   `npm run lint`: Run code linting.
*   *(Note: These commands will be available once scaffolding is complete via `package.json`)*
