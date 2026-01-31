# Plugin Assistant

## What This Is

A context-driven desktop application for music producers to manage plugin installations, organize presets, and discover the right tools for each production phase. The app adapts its interface based on where you are in the production process—making sounds (instruments), finding sounds (presets), maintaining installations, preparing sessions, or exploring your library.

## Core Value

Know what you have, where it is, and how to use it—organized by production workflow, not folder structure.

## Requirements

### Validated

<!-- Shipped and confirmed valuable. -->

- ✓ Plugin scanning (VST2/VST3/AU/CLAP detection) — existing
- ✓ SQLite database with plugin/preset metadata — existing
- ✓ Tagging, rating, and favorites system — existing
- ✓ Yabridge integration for Linux Wine bridge — existing
- ✓ React UI with Radix components and Tailwind CSS — existing
- ✓ Multiple UI mode support — existing
- ✓ Maintenance mode with real installation health data — v1.0 (disk usage, broken paths, yabridge sync)
- ✓ Five-mode production workflow system — v1.0 (Make Sound, Find Sound, Maintenance, Session Prep, Explore)
- ✓ Keyboard shortcuts for mode switching — v1.0 (Cmd/Ctrl + 1-5)
- ✓ Smooth mode transitions with animations — v1.0 (Framer Motion AnimatePresence)
- ✓ Session tracking with projects, types, and tags — v1.0 (active session timer, analytics dashboard)
- ✓ Plugin rediscovery features — v1.0 (unused plugin detection, vendor grouping, usage stats)
- ✓ Plugin knowledge base with FTS5 search — v1.0 (description, how-to, best practices, notes)
- ✓ Preset search with tag filtering — v1.0 (FTS5 full-text search, combined search modes)
- ✓ Preset location management — v1.0 (view and manage preset file paths)
- ✓ Individual preset annotations — v1.0 (notes and tags per preset)

### Active

<!-- Current scope. Building toward these. -->

(None - all v1.0 requirements shipped)

### Out of Scope

<!-- Explicit boundaries. Includes reasoning to prevent re-adding. -->

- AI-powered natural language search — deferred to future milestone
- Real-time DAW integration — requires DAW API support, complex integration
- Community features and preset sharing — deferred to future milestone
- Mobile companion app — deferred to future milestone
- Automatic knowledge base population — manual entry sufficient for now
- Audio preset previews — complex feature requiring audio processing engine

## Context

**Shipped v1.0 with:**
- 10,864 LOC TypeScript/TSX
- 90 files created/modified
- 4 phases, 18 plans executed over 14 days
- Tech stack: Electron, React, TypeScript, SQLite, TanStack Virtual, Framer Motion, Radix UI, Tailwind CSS

**Architecture patterns established:**
- Zustand stores for feature-specific state management
- IPC handlers following DatabaseManager injection pattern
- FTS5 virtual tables with external content pattern for full-text search
- Debounced search (300-500ms) to prevent excessive backend queries
- Lazy-loaded UI sections for performance optimization

**Technical decisions from v1.0:**
- File-based yabridge sync timestamp (main process has no localStorage)
- 6-month threshold for unused plugin detection (configurable)
- BM25 column weights for knowledge base search relevance (name: 10, manufacturer: 8, description: 5)
- Quote-escaping for FTS5 queries to prevent syntax errors
- Tag AND logic using GROUP BY HAVING (all specified tags must match)
- Factory preset paths ordered first (type DESC) for consistent display

**Known technical debt:**
- Some catch blocks swallow errors without user feedback
- Database migration fragility (manual rollback required)
- No automated test coverage yet

## Constraints

- **Tech stack:** Must use existing Electron/React/TypeScript/SQLite stack — architecture is solid and performant
- **Cross-platform:** Must support Linux, macOS, Windows — Electron handles this well
- **Performance:** Must handle 500+ plugins smoothly with <100ms search latency — achieved with FTS5 and TanStack Virtual
- **Manual data entry:** Knowledge base content is user-entered (no automatic population)

## Key Decisions

<!-- Decisions that constrain future work. Outcome tracked after shipping. -->

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Five distinct modes instead of four | Make a Sound (plugins) and Find a Sound (presets) separated for workflow clarity | ✓ Good - users appreciate mode-specific contexts |
| File-based yabridge sync timestamp | Main process has no localStorage access | ✓ Good - simple and reliable |
| FTS5 for knowledge base and preset search | Fast full-text search with relevance ranking | ✓ Good - <100ms search latency achieved |
| 6-month threshold for unused plugins | Balance between discovery and noise | — Pending user feedback |
| Quote-escape FTS5 queries | Prevent special characters from breaking MATCH syntax | ✓ Good - eliminates search crashes |
| Separate KB update from plugin annotations | Semantic clarity for different UI contexts | ✓ Good - clean separation of concerns |
| Session tracking with projects/types/tags | Rich metadata for analytics and session prep | ✓ Good - enables useful analytics dashboard |
| Lazy-load vendor plugin lists | Performance optimization for large libraries | ✓ Good - smooth UI with 500+ plugins |
| Debounced search inputs (300-500ms) | Prevent excessive backend queries during typing | ✓ Good - responsive without overload |

---
*Last updated: 2026-01-30 after v1.0 milestone*
