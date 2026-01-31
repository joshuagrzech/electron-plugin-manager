# Roadmap: Plugin Assistant

## Overview

Transform the existing plugin manager into a production assistant by fixing incomplete features and adding context-aware capabilities. Start by completing the Maintenance mode implementation, restructure the UI into five distinct production modes, add session tracking and discovery features, then enhance plugin knowledge management and preset handling. This roadmap prioritizes making the existing foundation production-ready before adding new capabilities.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Maintenance Mode Completion** - Replace placeholders with real installation health data
- [x] **Phase 2: Five-Mode Restructure** - Split "Find a Sound" into Make/Find modes with smooth transitions
- [x] **Phase 3: Session Tracking & Discovery** - Add session prep and explore modes with usage analytics
- [ ] **Phase 4: Knowledge Base & Preset Enhancement** - Add plugin learning features and improve preset management

## Phase Details

### Phase 1: Maintenance Mode Completion
**Goal**: Maintenance mode displays real installation health data instead of placeholder values
**Depends on**: Nothing (first phase, brownfield project with existing infrastructure)
**Requirements**: MAINT-01, MAINT-02, MAINT-03, MAINT-04, MAINT-05, MAINT-06, MAINT-07
**Success Criteria** (what must be TRUE):
  1. User sees actual plugin count (not placeholder "47")
  2. User sees total disk usage consumed by plugins
  3. User sees count of broken paths with list of affected plugins
  4. User sees yabridge sync status with last sync timestamp
  5. User can trigger yabridge sync and plugin rescan from Maintenance mode
**Plans**: 2 plans

Plans:
- [x] 01-01-PLAN.md — Backend infrastructure for maintenance metrics (MaintenanceService + IPC)
- [x] 01-02-PLAN.md — Frontend integration with real data and action buttons

### Phase 2: Five-Mode Restructure
**Goal**: Application has five distinct modes with smooth transitions and proper keyboard shortcuts
**Depends on**: Phase 1
**Requirements**: MODE-01, MODE-02, MODE-03, MODE-04, MODE-05, MODE-06
**Success Criteria** (what must be TRUE):
  1. User can switch between Make a Sound, Find a Sound, Maintenance, Session Prep, and Explore modes
  2. User can switch modes via keyboard shortcuts (Cmd/Ctrl + 1/2/3/4/5)
  3. User can switch modes via sidebar UI with mode switcher component
  4. Mode transitions animate smoothly using Framer Motion
  5. Make a Sound mode shows plugin grid filtered for instruments and effects
  6. Find a Sound mode shows preset browser across all plugins
**Plans**: 3 plans

Plans:
- [x] 02-01-PLAN.md — Mode infrastructure and view components (5 modes, extracted views)
- [x] 02-02-PLAN.md — Keyboard shortcuts and animation integration (AnimatePresence)
- [x] 02-03-PLAN.md — Verification checkpoint (test all modes and transitions)

### Phase 3: Session Tracking & Discovery
**Goal**: Users can track plugin usage in sessions and rediscover forgotten plugins through analytics
**Depends on**: Phase 2
**Requirements**: SESSION-01, SESSION-02, SESSION-03, SESSION-04, SESSION-05, SESSION-06, DISC-01, DISC-02, DISC-03, DISC-04, DISC-05
**Success Criteria** (what must be TRUE):
  1. User can create named session entries with project name and date
  2. User can log which plugins were used in each session
  3. Session Prep mode displays recent sessions with plugin lists
  4. Explore mode shows plugins not used recently (6+ months) for rediscovery
  5. Explore mode groups plugins by vendor with usage statistics
**Plans**: 8 plans

Plans:
- [x] 03-01-PLAN.md — Database foundation for session tracking
- [x] 03-02-PLAN.md — Session Prep mode UI implementation
- [x] 03-06-PLAN.md — Enhanced session system (projects, types, tags)
- [x] 03-07-PLAN.md — Session types and tags UI
- [x] 03-08-PLAN.md — Active session tracking with live timer
- [x] 03-09-PLAN.md — Projects feature implementation
- [x] 03-10-PLAN.md — Analytics and insights dashboard
- [x] 03-11-PLAN.md — Discovery features (unused plugins, vendor grouping)

### Phase 4: Knowledge Base & Preset Enhancement
**Goal**: Users can document how to use plugins and manage preset locations effectively
**Depends on**: Phase 3
**Requirements**: KB-01, KB-02, KB-03, KB-04, KB-05, KB-06, PRESET-01, PRESET-02, PRESET-03, PRESET-04, PRESET-05
**Success Criteria** (what must be TRUE):
  1. User can add description, how-to guide, and best practices to any plugin
  2. Knowledge base fields display in plugin detail view
  3. Knowledge base content is searchable across all plugins
  4. Find a Sound mode searches presets across all plugins with tag filtering
  5. User can view and manage preset file locations consistently
**Plans**: 5 plans

Plans:
- [ ] 04-01-PLAN.md — Knowledge base database schema (FTS5, migrations, CRUD)
- [ ] 04-02-PLAN.md — Preset search enhancement (FTS5, combined filtering)
- [ ] 04-03-PLAN.md — Knowledge base UI (tabbed editor, IPC wiring)
- [ ] 04-04-PLAN.md — Preset discovery UI (search, location manager)
- [ ] 04-05-PLAN.md — Preset annotation UI (notes and tags for individual presets)

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Maintenance Mode Completion | 2/2 | ✓ Complete | 2026-01-18 |
| 2. Five-Mode Restructure | 3/3 | ✓ Complete | 2026-01-18 |
| 3. Session Tracking & Discovery | 8/8 | ✓ Complete | 2026-01-19 |
| 4. Knowledge Base & Preset Enhancement | 0/5 | Ready | - |

---
*Last updated: 2026-01-30*
