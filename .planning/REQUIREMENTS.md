# Requirements: Plugin Assistant

**Defined:** 2026-01-18
**Core Value:** Know what you have, where it is, and how to use it—organized by production workflow, not folder structure.

## v1 Requirements

Requirements for this milestone. Each maps to roadmap phases.

### Mode System

- [x] **MODE-01**: Application has five distinct modes: Make a Sound, Find a Sound, Maintenance, Session Prep, Explore
- [x] **MODE-02**: User can switch between modes using keyboard shortcuts (Cmd/Ctrl + 1/2/3/4/5)
- [x] **MODE-03**: User can switch modes via mode switcher UI in sidebar
- [x] **MODE-04**: Mode transitions use smooth animations (Framer Motion AnimatePresence)
- [x] **MODE-05**: Make a Sound mode displays plugin grid/list filtered for instruments and effects
- [x] **MODE-06**: Find a Sound mode displays presets across all plugins with search and filtering

### Plugin Knowledge Base

- [ ] **KB-01**: User can add description text to any plugin (what it does)
- [ ] **KB-02**: User can add how-to guide to any plugin (how to use it)
- [ ] **KB-03**: User can add best practices to any plugin (dos and donts)
- [ ] **KB-04**: User can add personal notes to any plugin (existing notes field)
- [ ] **KB-05**: Knowledge base fields are displayed in plugin detail view
- [ ] **KB-06**: Knowledge base content is searchable

### Maintenance Mode

- [x] **MAINT-01**: Maintenance mode shows real plugin count (not placeholder)
- [x] **MAINT-02**: Maintenance mode shows disk usage by plugins (total size)
- [x] **MAINT-03**: Maintenance mode shows broken paths count with list of affected plugins
- [x] **MAINT-04**: Maintenance mode shows yabridge sync status with last sync date
- [x] **MAINT-05**: User can trigger yabridge sync from Maintenance mode
- [x] **MAINT-06**: User can trigger plugin rescan from Maintenance mode
- [x] **MAINT-07**: Maintenance mode displays installation health indicators

### Session Tracking

- [x] **SESSION-01**: Application tracks which plugins are used in sessions
- [x] **SESSION-02**: User can create named session entries (project name, date)
- [x] **SESSION-03**: User can log plugins used in a session
- [x] **SESSION-04**: Session Prep mode displays recent sessions with plugin lists
- [x] **SESSION-05**: User can view "plugins used in this session" detail
- [x] **SESSION-06**: Sessions are stored in database with timestamps

### Discovery Features

- [x] **DISC-01**: Explore mode shows plugins not used recently (6+ months)
- [x] **DISC-02**: Explore mode displays usage statistics (most/least used plugins)
- [x] **DISC-03**: Explore mode groups plugins by vendor with usage counts
- [x] **DISC-04**: User can explore all plugins from specific vendor
- [x] **DISC-05**: Explore mode suggests forgotten/rediscovered plugins

### Preset Management

- [ ] **PRESET-01**: Find a Sound mode searches presets across all plugins
- [ ] **PRESET-02**: User can filter presets by tags
- [ ] **PRESET-03**: User can view preset file locations
- [ ] **PRESET-04**: Preset paths are managed consistently in database
- [ ] **PRESET-05**: User can add notes and tags to individual presets

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### AI Features

- **AI-01**: Natural language preset search ("warm pad", "punchy kick")
- **AI-02**: Automatic plugin tagging based on audio analysis
- **AI-03**: Preset recommendations based on current project

### DAW Integration

- **DAW-01**: Real-time communication with Ableton Live
- **DAW-02**: Auto-load plugin chains directly into DAW
- **DAW-03**: Sync session history from DAW project files

### Advanced Discovery

- **ADV-01**: Relationship graph visualization (D3.js or React Flow)
- **ADV-02**: Plugin chains system (save multi-plugin setups)
- **ADV-03**: Performance monitoring (CPU/RAM per plugin)

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| Community preset sharing | Deferred to Phase 4 per PRD |
| Mobile companion app | Deferred to Phase 5 per PRD |
| Automatic knowledge base population | Manual entry sufficient for v1, database integration later |
| Real-time DAW plugin loading | Requires DAW API support, deferred to Phase 3 |
| Audio preset previews | Complex feature requiring audio processing, future enhancement |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| MODE-01 | Phase 2 | Complete |
| MODE-02 | Phase 2 | Complete |
| MODE-03 | Phase 2 | Complete |
| MODE-04 | Phase 2 | Complete |
| MODE-05 | Phase 2 | Complete |
| MODE-06 | Phase 2 | Complete |
| KB-01 | Phase 4 | Pending |
| KB-02 | Phase 4 | Pending |
| KB-03 | Phase 4 | Pending |
| KB-04 | Phase 4 | Pending |
| KB-05 | Phase 4 | Pending |
| KB-06 | Phase 4 | Pending |
| MAINT-01 | Phase 1 | Complete |
| MAINT-02 | Phase 1 | Complete |
| MAINT-03 | Phase 1 | Complete |
| MAINT-04 | Phase 1 | Complete |
| MAINT-05 | Phase 1 | Complete |
| MAINT-06 | Phase 1 | Complete |
| MAINT-07 | Phase 1 | Complete |
| SESSION-01 | Phase 3 | Complete |
| SESSION-02 | Phase 3 | Complete |
| SESSION-03 | Phase 3 | Complete |
| SESSION-04 | Phase 3 | Complete |
| SESSION-05 | Phase 3 | Complete |
| SESSION-06 | Phase 3 | Complete |
| DISC-01 | Phase 3 | Complete |
| DISC-02 | Phase 3 | Complete |
| DISC-03 | Phase 3 | Complete |
| DISC-04 | Phase 3 | Complete |
| DISC-05 | Phase 3 | Complete |
| PRESET-01 | Phase 4 | Pending |
| PRESET-02 | Phase 4 | Pending |
| PRESET-03 | Phase 4 | Pending |
| PRESET-04 | Phase 4 | Pending |
| PRESET-05 | Phase 4 | Pending |

**Coverage:**
- v1 requirements: 31 total
- Mapped to phases: 31
- Unmapped: 0 ✓

---
*Requirements defined: 2026-01-18*
*Last updated: 2026-01-19 after Phase 3 completion*
