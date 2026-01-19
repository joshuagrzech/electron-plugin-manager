# Requirements: Plugin Assistant

**Defined:** 2026-01-18
**Core Value:** Know what you have, where it is, and how to use it—organized by production workflow, not folder structure.

## v1 Requirements

Requirements for this milestone. Each maps to roadmap phases.

### Mode System

- [ ] **MODE-01**: Application has five distinct modes: Make a Sound, Find a Sound, Maintenance, Session Prep, Explore
- [ ] **MODE-02**: User can switch between modes using keyboard shortcuts (Cmd/Ctrl + 1/2/3/4/5)
- [ ] **MODE-03**: User can switch modes via mode switcher UI in sidebar
- [ ] **MODE-04**: Mode transitions use smooth animations (Framer Motion AnimatePresence)
- [ ] **MODE-05**: Make a Sound mode displays plugin grid/list filtered for instruments and effects
- [ ] **MODE-06**: Find a Sound mode displays presets across all plugins with search and filtering

### Plugin Knowledge Base

- [ ] **KB-01**: User can add description text to any plugin (what it does)
- [ ] **KB-02**: User can add how-to guide to any plugin (how to use it)
- [ ] **KB-03**: User can add best practices to any plugin (dos and donts)
- [ ] **KB-04**: User can add personal notes to any plugin (existing notes field)
- [ ] **KB-05**: Knowledge base fields are displayed in plugin detail view
- [ ] **KB-06**: Knowledge base content is searchable

### Maintenance Mode

- [ ] **MAINT-01**: Maintenance mode shows real plugin count (not placeholder)
- [ ] **MAINT-02**: Maintenance mode shows disk usage by plugins (total size)
- [ ] **MAINT-03**: Maintenance mode shows broken paths count with list of affected plugins
- [ ] **MAINT-04**: Maintenance mode shows yabridge sync status with last sync date
- [ ] **MAINT-05**: User can trigger yabridge sync from Maintenance mode
- [ ] **MAINT-06**: User can trigger plugin rescan from Maintenance mode
- [ ] **MAINT-07**: Maintenance mode displays installation health indicators

### Session Tracking

- [ ] **SESSION-01**: Application tracks which plugins are used in sessions
- [ ] **SESSION-02**: User can create named session entries (project name, date)
- [ ] **SESSION-03**: User can log plugins used in a session
- [ ] **SESSION-04**: Session Prep mode displays recent sessions with plugin lists
- [ ] **SESSION-05**: User can view "plugins used in this session" detail
- [ ] **SESSION-06**: Sessions are stored in database with timestamps

### Discovery Features

- [ ] **DISC-01**: Explore mode shows plugins not used recently (6+ months)
- [ ] **DISC-02**: Explore mode displays usage statistics (most/least used plugins)
- [ ] **DISC-03**: Explore mode groups plugins by vendor with usage counts
- [ ] **DISC-04**: User can explore all plugins from specific vendor
- [ ] **DISC-05**: Explore mode suggests forgotten/rediscovered plugins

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
| MODE-01 | TBD | Pending |
| MODE-02 | TBD | Pending |
| MODE-03 | TBD | Pending |
| MODE-04 | TBD | Pending |
| MODE-05 | TBD | Pending |
| MODE-06 | TBD | Pending |
| KB-01 | TBD | Pending |
| KB-02 | TBD | Pending |
| KB-03 | TBD | Pending |
| KB-04 | TBD | Pending |
| KB-05 | TBD | Pending |
| KB-06 | TBD | Pending |
| MAINT-01 | TBD | Pending |
| MAINT-02 | TBD | Pending |
| MAINT-03 | TBD | Pending |
| MAINT-04 | TBD | Pending |
| MAINT-05 | TBD | Pending |
| MAINT-06 | TBD | Pending |
| MAINT-07 | TBD | Pending |
| SESSION-01 | TBD | Pending |
| SESSION-02 | TBD | Pending |
| SESSION-03 | TBD | Pending |
| SESSION-04 | TBD | Pending |
| SESSION-05 | TBD | Pending |
| SESSION-06 | TBD | Pending |
| DISC-01 | TBD | Pending |
| DISC-02 | TBD | Pending |
| DISC-03 | TBD | Pending |
| DISC-04 | TBD | Pending |
| DISC-05 | TBD | Pending |
| PRESET-01 | TBD | Pending |
| PRESET-02 | TBD | Pending |
| PRESET-03 | TBD | Pending |
| PRESET-04 | TBD | Pending |
| PRESET-05 | TBD | Pending |

**Coverage:**
- v1 requirements: 31 total
- Mapped to phases: 0
- Unmapped: 31 ⚠️

---
*Requirements defined: 2026-01-18*
*Last updated: 2026-01-18 after initial definition*
