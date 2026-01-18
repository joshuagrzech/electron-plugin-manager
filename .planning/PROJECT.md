# Plugin Assistant

## What This Is

A context-driven desktop application for managing music production plugins. Evolving from a static plugin database into an adaptive production assistant with modern, hardware-inspired UI. Built on Electron with React, targeting hobbyist musicians and Linux-based producers managing personal plugin libraries.

## Core Value

**Your plugins, organized by how you actually work — not by folder structure.** The UI should feel premium, fluid, and match the dark aesthetics of modern DAWs.

## Requirements

### Validated

<!-- Shipped and confirmed valuable. -->

- ✓ Plugin scanning (VST2/VST3/AU/CLAP formats) — existing
- ✓ Plugin metadata storage (SQLite via better-sqlite3) — existing
- ✓ Plugin tagging system with custom tags — existing
- ✓ 5-star rating system per plugin — existing
- ✓ Notes per plugin — existing
- ✓ Plugin filtering by tags and categories — existing
- ✓ Preset management (scan, store, organize) — existing
- ✓ Preset tagging and annotations — existing
- ✓ Yabridge integration (path config, sync, status) — existing
- ✓ Cross-platform Electron architecture — existing

### Active

<!-- Current scope. Building toward these. -->

- [ ] "Glass Rack" design system (Tailwind tokens: slate-950 backgrounds, cyan-400 accents, Inter typography)
- [ ] Component library migration (shadcn/ui + Radix UI primitives)
- [ ] Command palette (cmdk) as primary search/interaction method
- [ ] Framer Motion animation layer (layout transitions, card hovers, modal entrances)
- [ ] Plugin card redesign (blurred logo background, tag pills, hover glow)
- [ ] Sidebar redesign (glass aesthetic, mode-switching ready)
- [ ] Detail panel redesign (slide-in with spring animation)
- [ ] Settings modal redesign (Radix Dialog with backdrop blur)
- [ ] Preset browser redesign (consistent with new design system)
- [ ] Yabridge settings redesign (Radix Accordion, collapsible panels)
- [ ] Toast notifications (Radix Toast for success/error feedback)
- [ ] Keyboard navigation (Tab, Arrow keys, Enter/Space throughout)
- [ ] Accessible focus indicators (cyan-400 rings, 3px width)

### Out of Scope

<!-- Explicit boundaries. Includes reasoning to prevent re-adding. -->

- 4-mode system (Find a Sound, Maintenance, Session Prep, Explore) — future milestone after UI foundation
- Plugin chains (saved multi-plugin setups) — requires mode system
- Session history tracking — requires mode system
- Relationship graph visualization — complex feature for Explore mode
- DAW integration — Phase 3 per PRD
- TanStack Virtual — library under 100 plugins, not needed yet
- AI-powered features — Phase 2 per PRD
- Community features — Phase 4 per PRD
- Mobile companion — Phase 5 per PRD

## Context

**Technical Environment:**
- Electron 39 + React 19 + TypeScript 5.9
- Existing Tailwind CSS setup (needs token updates)
- Zustand state management (preserve)
- SQLite database with 8 migrations (preserve)
- IPC-based architecture (preserve)

**Migration Strategy:**
- Incremental migration — evolve existing codebase
- Backend remains unchanged (database, services, IPC handlers)
- Frontend components replaced one-by-one with shadcn/ui equivalents
- Design tokens updated in tailwind.config.js

**Reference PRD:**
- "Glass Rack" aesthetic defined with specific Tailwind values
- shadcn/ui + Radix UI as component foundation
- Framer Motion for all animations
- cmdk for command palette
- Target: premium, fluid, hardware-inspired dark theme

## Constraints

- **Tech stack**: Must use shadcn/ui + Radix UI + Framer Motion + cmdk — per PRD specification
- **Migration**: Incremental — cannot break existing features during transition
- **Accessibility**: WCAG AA compliant, full keyboard navigation, screen reader support
- **Performance**: < 100ms search response, 60fps animations
- **Platform**: Linux primary (yabridge support), cross-platform builds

## Key Decisions

<!-- Decisions that constrain future work. Add throughout project lifecycle. -->

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| shadcn/ui over custom components | Consistent patterns, accessibility built-in, faster development | — Pending |
| Radix UI primitives | Unstyled, accessible, composable — matches PRD requirement | — Pending |
| Framer Motion over CSS transitions | Layout animations, spring physics, AnimatePresence — PRD specified | — Pending |
| cmdk for command palette | De facto standard, keyboard-first, integrates with Radix | — Pending |
| Keep Zustand | Already working well, no need to change state management | — Pending |
| Keep better-sqlite3 | Database layer is solid, no migration needed | — Pending |

---
*Last updated: 2026-01-18 after initialization*
