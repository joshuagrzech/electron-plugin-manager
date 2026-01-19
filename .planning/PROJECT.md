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

### Active

<!-- Current scope. Building toward these. -->

- [ ] Maintenance mode: Replace placeholder values with real installation health data
- [ ] Mode restructure: Split "Find a Sound" into "Make a Sound" (plugins) and "Find a Sound" (presets)
- [ ] Plugin knowledge base: Add fields for description, how-to guides, best practices, dos/donts
- [ ] Session Prep mode: Track recent projects and plugin usage patterns
- [ ] Explore mode: Usage analytics, rediscovery features, vendor grouping
- [ ] Preset location management: Improved handling of preset paths across plugins
- [ ] Feature refinement: Polish existing tagging, filtering, and search capabilities

### Out of Scope

<!-- Explicit boundaries. Includes reasoning to prevent re-adding. -->

- AI-powered natural language search — deferred to Phase 2 per PRD
- Real-time DAW integration — deferred to Phase 3 per PRD
- Community features and preset sharing — deferred to Phase 4 per PRD
- Mobile companion app — deferred to Phase 5 per PRD
- Automatic knowledge base population — future enhancement (manual entry for now)

## Context

This is a brownfield project with existing Electron/React infrastructure. The app currently has basic plugin management and three UI modes (find-sound, maintenance, creative), but many features are incomplete or placeholder implementations. The goal is to align the application with the Plugin Assistant PRD, transforming it from a plugin database into a production assistant that adapts to workflow context.

**Existing codebase analysis:**
- See `.planning/codebase/` for detailed architecture, stack, conventions
- Key concerns from audit: Database migration fragility, error swallowing in catch blocks, localStorage for critical paths, missing test coverage
- Main tech debt: Dual preset path storage, manual file operations without transaction safety

**What the user wants:**
- Manage plugin installations and preset locations effectively
- During production, find the right plugin for the current task based on production phase
- Learn how to use plugins through descriptions, guides, best practices, and personal notes

## Constraints

- **Tech stack:** Must use existing Electron/React/TypeScript/SQLite stack — existing architecture is solid
- **Cross-platform:** Must support Linux, macOS, Windows — Electron handles this
- **Performance:** Must handle 500+ plugins smoothly with <100ms search latency — TanStack Virtual already integrated
- **Manual data entry:** Knowledge base content will be user-entered until database integration is ready

## Key Decisions

<!-- Decisions that constrain future work. Add throughout project lifecycle. -->

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Five distinct modes instead of four | User wants Make a Sound (plugins) and Find a Sound (presets) separated | — Pending |
| Manual knowledge base initially | Allows immediate usefulness while external database is being built | — Pending |
| Session Prep and Explore as priorities | Core to making the app production-useful vs just a catalog | — Pending |
| Fix Maintenance mode first | Most obviously incomplete part of current implementation | — Pending |

---
*Last updated: 2026-01-18 after initialization*
