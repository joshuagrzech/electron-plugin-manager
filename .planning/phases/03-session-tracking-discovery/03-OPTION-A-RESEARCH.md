# Option A: Enhanced Session & Project Management System

**Research Document**
**Date:** 2025-01-18
**Status:** Proposed Enhancement

---

## Overview

This document outlines a comprehensive enhancement to the session tracking system, addressing gaps in the minimal implementation (Plan 03-02) by adding:

1. **Project Management** - Projects as first-class entities with sessions grouped under them
2. **Session Types/Categories** - Predefined workflow types (mixing, mastering, sound design, etc.)
3. **Session Tagging** - Tag-based organization using existing tag infrastructure
4. **Active Session Tracking** - Start/stop buttons with duration tracking
5. **Automatic Plugin Tracking** - Record plugins as they're used during active sessions
6. **Time-based Analytics** - Session duration statistics and productivity insights

---

## Problems Solved

### Current Issues
1. **No project organization** - Sessions float independently, can't group by project/album
2. **No session categorization** - Can't filter by workflow type (mixing vs mastering)
3. **Manual plugin addition** - Users must remember to add plugins manually
4. **No time tracking** - Can't see how long sessions lasted
5. **No active session concept** - Everything is retrospective
6. **Limited metadata** - Sessions are underutilized, missing rich context

### User Pain Points
- "I have 20 sessions for my album project, but they're mixed with other work"
- "I want to see only my mixing sessions"
- "I forgot which plugins I used in yesterday's session"
- "How much time am I spending on mastering vs creative work?"
- "I need tags like 'client-work' or 'personal' on my sessions"

---

## Database Schema Changes

### Migration V11: Enhanced Session System

#### 1. Projects Table (NEW)

```sql
CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  color TEXT DEFAULT '#10b981',  -- Hex color for UI theming
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  is_archived INTEGER DEFAULT 0 CHECK (is_archived IN (0, 1))
);

CREATE INDEX idx_projects_archived ON projects(is_archived);
CREATE INDEX idx_projects_name ON projects(name COLLATE NOCASE);
```

**Design decisions:**
- `color`: Visual distinction in UI (default emerald)
- `is_archived`: Completed projects don't clutter active list
- Name index: Fast search/autocomplete

#### 2. Sessions Table Updates

```sql
-- Add new columns to existing sessions table
ALTER TABLE sessions ADD COLUMN project_id TEXT REFERENCES projects(id) ON DELETE SET NULL;
ALTER TABLE sessions ADD COLUMN session_type TEXT CHECK (session_type IN (
  'recording', 'arrangement', 'sound-design', 'mixing', 'mastering', 'creative', 'practice'
));
ALTER TABLE sessions ADD COLUMN started_at DATETIME;
ALTER TABLE sessions ADD COLUMN ended_at DATETIME;
ALTER TABLE sessions ADD COLUMN duration_seconds INTEGER;  -- Calculated: ended_at - started_at

CREATE INDEX idx_sessions_project ON sessions(project_id);
CREATE INDEX idx_sessions_type ON sessions(session_type);
CREATE INDEX idx_sessions_started ON sessions(started_at DESC);
```

**Design decisions:**
- `project_id`: NULL for standalone sessions, links to project when grouped
- `session_type`: Enum-like constraint enforces valid types
- `started_at/ended_at`: Precise timestamps for duration calculation
- `duration_seconds`: Denormalized for fast queries (avoid repeated calculations)
- ON DELETE SET NULL: Deleting project doesn't delete its sessions (orphan them)

#### 3. Session Tags (NEW)

```sql
CREATE TABLE session_tags (
  session_id TEXT NOT NULL,
  tag_id INTEGER NOT NULL,
  PRIMARY KEY (session_id, tag_id),
  FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE,
  FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
);

CREATE INDEX idx_session_tags_session ON session_tags(session_id);
CREATE INDEX idx_session_tags_tag ON session_tags(tag_id);
```

**Design decisions:**
- Reuses existing `tags` table (shared with plugins/presets)
- Same pattern as `plugin_tags` and `preset_tags`
- Enables filtering: "Show all sessions tagged 'client-work'"

#### 4. Active Session Tracking

```sql
-- Add to sessions table
ALTER TABLE sessions ADD COLUMN is_active INTEGER DEFAULT 0 CHECK (is_active IN (0, 1));

CREATE INDEX idx_sessions_active ON sessions(is_active);

-- Note: Only ONE session can be active at a time (enforced in application logic)
```

**Design decisions:**
- `is_active`: 1 = currently tracking, 0 = completed
- Application enforces: max 1 active session globally
- Active session gets plugins auto-added as user clicks them

---

## Session Types & Workflows

### Predefined Session Types

| Type | Color | Icon | Description |
|------|-------|------|-------------|
| **recording** | Red (#ef4444) | Mic | Tracking live instruments/vocals |
| **arrangement** | Blue (#3b82f6) | Layout | Song structure, composition |
| **sound-design** | Purple (#a855f7) | Waveform | Creating sounds, synthesis |
| **mixing** | Emerald (#10b981) | Sliders | Balance, EQ, dynamics |
| **mastering** | Amber (#f59e0b) | Gauge | Final polish, loudness |
| **creative** | Rose (#f43f5e) | Sparkles | Experimentation, sketching |
| **practice** | Slate (#64748b) | Target | Learning, skill building |

**UI Implementation:**
- Dropdown in SessionCreateForm
- Color-coded badges on SessionCard
- Filter buttons in Session Prep mode: "Show only Mixing sessions"
- Icon + color in session detail modal

---

## Projects Feature Design

### Project Entity

**Fields:**
- Name (required): "Album 2025", "Client Project - Smith"
- Description: Long-form notes
- Color: Visual theming (choose from palette)
- Created/Updated timestamps
- Is Archived: Hide completed projects

**UI Components:**

#### ProjectManager Component
- List all projects (unarchived by default)
- Create/Edit/Archive/Delete projects
- Click project → view all its sessions
- Session count per project
- Color swatch displayed

#### Project Selector (in SessionCreateForm)
- Dropdown: "Select Project (optional)"
- Shows recent 10 projects
- "+ Create New Project" inline option
- Can leave blank (standalone session)

#### Session Grouping (in SessionPrepView)
- Toggle: "Group by Project" vs "Show All"
- When grouped: Project headers with session counts
- Collapsible sections per project
- Standalone sessions in "Ungrouped" section

### Project Analytics

**Project Detail View:**
- Total sessions: 14
- Total time: 23h 45m
- By type: 6 mixing, 4 arrangement, 3 creative, 1 mastering
- Most used plugins (across all sessions)
- Timeline view (calendar with session dots)

---

## Active Session Tracking

### Concept: "Current Session"

**How it works:**
1. User clicks "Start Session" button
2. Session created with `started_at` timestamp, `is_active = 1`
3. Global banner appears: "🔴 Recording: Mixing Track 3 (23:45 elapsed)"
4. As user clicks plugins in Make a Sound mode, they auto-add to session
5. User clicks "Stop Session" button
6. Session updates with `ended_at`, `is_active = 0`, calculates `duration_seconds`

**UI Changes:**

#### Active Session Banner (NEW)
```
┌─────────────────────────────────────────────────────────┐
│ 🔴 Active: Mixing Track 3 • 00:23:45 elapsed            │
│ [Stop Session] [Add Note]                               │
└─────────────────────────────────────────────────────────┘
```

- Fixed top banner (above mode header)
- Live timer updates every second
- Red dot pulse animation
- Click "Stop Session" → Confirm dialog → End session
- "Add Note" quick-adds text note to session

#### Session Controls Widget (in Session Prep mode)

**When no active session:**
```
┌──────────────────────────────────┐
│ Start New Session                │
│ [Quick Start] [Detailed Setup]   │
└──────────────────────────────────┘
```

**Quick Start:**
- Prompts: "What are you working on?"
- Creates session with type auto-detected or default
- Starts immediately

**Detailed Setup:**
- Opens SessionCreateForm
- Adds "Start Now" checkbox
- Saves and starts if checked

**When session active:**
```
┌──────────────────────────────────┐
│ 🔴 Mixing Track 3 (23:45)        │
│ 12 plugins used                   │
│ [View Session] [Stop Session]    │
└──────────────────────────────────┘
```

### Auto-Tracking Plugin Usage

**When active session exists:**

```typescript
// In PluginGrid or DetailDrawer onClick handler
if (activeSession) {
  // Auto-add plugin to session (debounced, once per plugin)
  await addPluginToSession(activeSession.id, plugin.id)
}
```

**Implementation details:**
- Debounce: Don't add same plugin multiple times
- Timestamp: Record when plugin was first used in session
- Background: Doesn't interrupt user workflow
- Silent: No toast spam (maybe subtle badge update)

**UI indicator:**
- Plugin cards show green dot if "used in current session"
- Session detail shows plugins in chronological order of addition

---

## Session Tagging System

### Reuse Existing Tag Infrastructure

**Tags shared across:**
- Plugins (existing)
- Presets (existing)
- Sessions (NEW)

**Example use cases:**
- Tag session "client-work" for billing tracking
- Tag session "experimental" for creative sessions
- Tag session "album-xyz" for grouping across projects
- Tag session "urgent" for deadline tracking

### UI Implementation

#### SessionCreateForm Enhancement
```
┌────────────────────────────────────┐
│ Tags                               │
│ [#client-work] [#urgent] [+ Add]   │
└────────────────────────────────────┘
```

- Reuses TaggingSystem component (from plugin detail)
- Autocomplete from existing tags
- Create new tags inline

#### SessionCard Badge Display
```
┌─────────────────────────────┐
│ Mixing Track 3              │
│ Jan 18 • #client-work       │
│ 2 tags, 5 plugins           │
└─────────────────────────────┘
```

#### Filter by Tags (in Session Prep mode)
```
┌──────────────────────────────┐
│ Filter by Tags:              │
│ ○ All  ● client-work         │
│ ○ personal  ○ experimental   │
└──────────────────────────────┘
```

- Radio buttons or checkboxes
- Shows only sessions with selected tags
- Clear filter button

---

## Time Tracking & Analytics

### Duration Tracking

**Automatic calculation:**
```typescript
duration_seconds = (ended_at - started_at) / 1000
```

**Display formats:**
- Short: "2h 15m"
- Detailed: "2 hours, 15 minutes, 30 seconds"
- Total (sum): "23h 45m across 8 sessions"

### Analytics Queries

#### Most Productive Day
```sql
SELECT 
  DATE(started_at) as day,
  COUNT(*) as session_count,
  SUM(duration_seconds) as total_seconds
FROM sessions
WHERE started_at IS NOT NULL
GROUP BY day
ORDER BY total_seconds DESC
LIMIT 1;
```

#### Time by Session Type
```sql
SELECT 
  session_type,
  COUNT(*) as count,
  SUM(duration_seconds) as total_seconds,
  AVG(duration_seconds) as avg_seconds
FROM sessions
WHERE session_type IS NOT NULL
GROUP BY session_type
ORDER BY total_seconds DESC;
```

#### Weekly Breakdown
```sql
SELECT 
  strftime('%Y-%W', started_at) as week,
  session_type,
  COUNT(*) as count,
  SUM(duration_seconds) as total_seconds
FROM sessions
WHERE started_at > datetime('now', '-12 weeks')
GROUP BY week, session_type
ORDER BY week DESC, session_type;
```

### Analytics UI (Session Prep mode, new tab?)

**Session Statistics Card:**
```
┌────────────────────────────────────┐
│ This Week                          │
│ ────────────────────────────────  │
│ 8 sessions • 12h 30m total         │
│                                    │
│ By Type:                           │
│ 🟢 Mixing    4 sessions  6h 15m    │
│ 🔵 Arrange   2 sessions  3h 45m    │
│ 🟣 Creative  2 sessions  2h 30m    │
└────────────────────────────────────┘
```

**Time Chart (optional, future enhancement):**
- Bar chart: Sessions per week (last 12 weeks)
- Pie chart: Time by session type
- Line chart: Average session length over time

---

## Implementation Waves

### Wave 1: Database & Backend (Plan 03-06)
- Migration V11: Projects, session updates, session_tags tables
- DatabaseManager methods:
  - `createProject`, `getProjects`, `updateProject`, `deleteProject`, `archiveProject`
  - `getSessionsByProject`, `getActiveSession`, `startSession`, `stopSession`
  - `addSessionTag`, `removeSessionTag`, `getSessionTags`
  - `getSessionDuration`, `getSessionTypeStats`, `getTimeByType`
- IPC handlers for all new methods
- Preload API exposure

**Deliverable:** Backend ready for enhanced sessions

### Wave 2: Session Types & Tags (Plan 03-07)
- Update SessionCreateForm: Add type dropdown, tag selector
- Update SessionCard: Show type badge, tag chips
- Update SessionDetailModal: Show type, tags, duration
- Add type/tag filters to SessionPrepView
- Session type color theming throughout UI

**Deliverable:** Sessions have types and tags

### Wave 3: Active Session Tracking (Plan 03-08)
- Create ActiveSessionBanner component (fixed top banner)
- Create SessionControlsWidget component
- Add "Start Session" / "Stop Session" buttons
- Live timer (updates every second)
- Auto-add plugins to active session (on click in Make a Sound mode)
- Stop session flow with confirmation

**Deliverable:** Users can track sessions in real-time

### Wave 4: Projects Feature (Plan 03-09)
- Create ProjectManager component (new view or modal)
- Create ProjectSelector component (for SessionCreateForm)
- Create ProjectCard component
- Add "Group by Project" toggle to SessionPrepView
- Project detail view showing all sessions
- Project creation/editing/archiving

**Deliverable:** Full project management

### Wave 5: Analytics & Insights (Plan 03-10)
- Create SessionAnalytics component
- Time tracking queries and visualizations
- "This Week" stats card
- Session type breakdown
- Most productive times
- Duration trends

**Deliverable:** Data-driven insights for users

### Wave 6: Polish & Integration (Plan 03-11)
- Add "Add to Current Session" button in plugin detail drawer
- Show "Used in current session" indicator on plugin cards
- Session notes quick-add
- Session export (CSV, JSON)
- Keyboard shortcuts for start/stop session
- Settings for auto-tracking preferences

**Deliverable:** Production-ready feature set

---

## User Workflows

### Workflow 1: Starting a Session
```
User in Session Prep mode
↓
Clicks "Start Session"
↓
Quick form: "What are you working on?"
  - Autofills today's date
  - Suggests session type based on time of day
  - Optional: Select project
↓
Clicks "Start"
↓
Session starts, banner appears
↓
User switches to Make a Sound mode
↓
Clicks plugins → Auto-added to session
```

### Workflow 2: Managing Projects
```
User in Session Prep mode
↓
Clicks "Manage Projects" button
↓
ProjectManager modal opens
  - Shows all projects with session counts
  - Color-coded cards
↓
Clicks "+ New Project"
↓
Form: Name, Color, Description
↓
Saves project
↓
Next session creation → Can select this project
```

### Workflow 3: Reviewing Session History
```
User in Session Prep mode
↓
Toggles "Group by Project"
↓
Sees sessions grouped:
  - "Album 2025" (8 sessions, 12h total)
  - "Client - Smith" (3 sessions, 5h total)
  - "Ungrouped" (2 sessions)
↓
Clicks session card
↓
Detail modal shows:
  - Type: Mixing (🟢)
  - Duration: 2h 15m
  - 8 plugins used
  - Tags: #client-work, #urgent
```

### Workflow 4: Finding Sessions by Type
```
User in Session Prep mode
↓
Clicks "Filter" button
↓
Selects "Mixing" type filter
↓
Only mixing sessions displayed
↓
Sees: 12 mixing sessions, 28h total
```

---

## Edge Cases & Considerations

### Edge Case 1: Orphaned Sessions
- **Problem:** User deletes project, what happens to its sessions?
- **Solution:** `ON DELETE SET NULL` - Sessions become ungrouped
- **UI:** Show in "Ungrouped" section with warning icon

### Edge Case 2: Multiple Active Sessions
- **Problem:** User forgets to stop session, starts another
- **Solution:** Automatically stop previous session when starting new one
- **UI:** Confirmation dialog: "You have an active session. Stop it and start new?"

### Edge Case 3: Long-Running Sessions
- **Problem:** User forgets to stop session, runs for days
- **Solution:** Auto-stop after 12 hours of inactivity (configurable)
- **UI:** Notification: "We auto-stopped your session after 12 hours"

### Edge Case 4: Session Without Plugins
- **Problem:** User starts/stops session but never uses plugins
- **Solution:** Allow it, show "No plugins used" in detail
- **UI:** Suggest: "Add plugins manually if you remember"

### Edge Case 5: Tag Naming Conflicts
- **Problem:** User creates tag "mixing" but session type is "mixing"
- **Solution:** Allow it, they're different namespaces
- **UI:** Tag shows as "#mixing", type shows with icon

### Edge Case 6: Project Color Conflicts
- **Problem:** All projects same color
- **Solution:** Auto-suggest next color from palette when creating
- **UI:** Color picker with 12 preset colors

---

## Performance Considerations

### Query Optimization
- **Indexes:** All foreign keys and filter columns indexed
- **Denormalization:** Duration stored (avoid repeated calculations)
- **Pagination:** Limit session lists to 50, load more on scroll
- **Aggregations:** Pre-calculate weekly stats (background job?)

### Real-time Updates
- **Active timer:** JavaScript setInterval, updates every second
- **Auto-add plugins:** Debounced, max 1 request per second
- **Banner visibility:** CSS fixed position, no re-renders

### Database Size
- **Sessions:** Estimate 10KB per session with metadata
- **100 sessions:** ~1MB
- **1000 sessions:** ~10MB
- **Conclusion:** Negligible size impact

---

## Migration Strategy

### Backwards Compatibility
- **Existing sessions:** Remain valid, new fields NULL
- **No data loss:** ALTER TABLE is non-destructive
- **Gradual adoption:** Users not forced to use new features
- **Fallback:** If project deleted, sessions still work

### Migration Steps
1. Run V11 migration (add columns, create tables)
2. Existing sessions: `session_type = NULL`, `project_id = NULL`
3. Users can optionally update old sessions with type/project
4. New sessions require type selection (UX encouragement)

---

## Configuration & Settings

### User Preferences (Future)
```typescript
interface SessionSettings {
  autoTrackPlugins: boolean          // Auto-add to active session?
  autoStopAfterHours: number         // 0 = never, 12 = 12 hours
  defaultSessionType: SessionType    // Pre-select in form
  showActiveBanner: boolean          // Hide if distracting
  confirmStopSession: boolean        // Ask before stopping
}
```

**Settings UI:**
- Session Prep mode → Settings icon
- Toggles and sliders
- Saved to localStorage or user preferences table

---

## Success Metrics

### User Engagement
- % of users who start at least 1 session per week
- Average sessions per user per month
- Session completion rate (started vs stopped properly)

### Feature Adoption
- % of sessions with project assigned
- % of sessions with type assigned
- % of sessions with tags
- Average plugins per session

### Data Quality
- Average session duration (expect 1-4 hours)
- Sessions per project (expect 5-20)
- Tag diversity (expect 3-10 unique tags per user)

---

## Testing Requirements

### Unit Tests
- DatabaseManager session methods
- Duration calculation logic
- Active session state management
- Project CRUD operations

### Integration Tests
- Start/stop session flow
- Auto-add plugin to active session
- Project deletion cascade behavior
- Session filtering by type/tags

### Manual Testing
- Create session, start timer, stop after 5 minutes
- Start session, add plugins manually, stop
- Create project, link sessions, delete project
- Filter sessions by type, by tags, by project
- Active session banner persists across mode switches

---

## Future Enhancements (Post-Phase 3)

### Phase 4 Ideas
1. **Session Templates** - "Start a mixing session with these 5 plugins pre-added"
2. **Session Notes** - Rich text editor for detailed notes
3. **Session Export** - Export session report as PDF/Markdown
4. **DAW Integration** - Import session from DAW project file
5. **Session Comparison** - "Compare plugin usage across 3 mixing sessions"
6. **Session Snapshots** - Save plugin settings per session (future)

### Phase 5 Ideas
1. **Collaborative Sessions** - Multi-user sessions (if multi-user support added)
2. **Session Goals** - "Finish mixing by 5pm" with progress tracking
3. **Pomodoro Integration** - Break timer during sessions
4. **AI Insights** - "You use Serum most in creative sessions"
5. **Calendar Integration** - Sync sessions to Google Calendar

---

## Implementation Priority

### Must-Have (Core Functionality)
1. ✅ Session types (7 predefined types)
2. ✅ Session tags (reuse existing tag system)
3. ✅ Active session tracking (start/stop with timer)
4. ✅ Projects as separate entities
5. ✅ Duration tracking (started_at, ended_at)

### Should-Have (Enhanced UX)
1. ✅ Auto-add plugins to active session
2. ✅ Project grouping in Session Prep view
3. ✅ Type/tag filters
4. ✅ Session analytics (time by type)
5. ✅ Active session banner

### Nice-to-Have (Polish)
1. ⏳ Session statistics dashboard
2. ⏳ Session export
3. ⏳ Keyboard shortcuts
4. ⏳ Session templates
5. ⏳ Chart visualizations

---

## Estimated Effort

| Wave | Description | Estimated Lines | Estimated Time |
|------|-------------|-----------------|----------------|
| 1 | Database & Backend | ~300 lines | 2-3 hours |
| 2 | Session Types & Tags | ~400 lines | 3-4 hours |
| 3 | Active Session Tracking | ~500 lines | 4-5 hours |
| 4 | Projects Feature | ~600 lines | 4-6 hours |
| 5 | Analytics & Insights | ~400 lines | 3-4 hours |
| 6 | Polish & Integration | ~300 lines | 2-3 hours |

**Total:** ~2,500 lines, 18-25 hours of focused development

---

## Conclusion

Option A transforms session tracking from a simple log into a comprehensive production workflow management system. It addresses all the gaps identified:

✅ Projects organize sessions  
✅ Types categorize workflows  
✅ Tags add flexible metadata  
✅ Active tracking captures work in real-time  
✅ Time analytics provide insights  
✅ Auto-tracking reduces manual effort  

This enhancement makes Plugin Assistant a true production companion that learns from and adapts to the user's workflow.

---

*Research completed: 2025-01-18*  
*Ready for implementation planning*