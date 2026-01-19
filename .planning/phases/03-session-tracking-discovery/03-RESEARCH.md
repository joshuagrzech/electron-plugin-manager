# Phase 3 Research: Session Tracking & Discovery

**Phase:** 03-session-tracking-discovery
**Date:** 2025-01-18
**Status:** Planning

---

## Overview

Phase 3 implements two major features:
1. **Session Tracking** (SESSION-01 through SESSION-06) - Track plugin usage across production sessions
2. **Discovery Features** (DISC-01 through DISC-05) - Analytics and rediscovery of forgotten plugins

These features transform the Plugin Assistant from a static catalog into a dynamic production tool that learns from user behavior.

---

## Requirements Analysis

### Session Tracking (SESSION-*)

**SESSION-01:** Application tracks which plugins are used in sessions
- Need to track plugin usage timestamps
- Associate plugins with sessions
- Store in database for historical analysis

**SESSION-02:** User can create named session entries (project name, date)
- Form UI for creating sessions
- Store session metadata (name, date, description)
- Auto-generate timestamps

**SESSION-03:** User can log plugins used in a session
- UI to add plugins to current session
- Many-to-many relationship (session ↔ plugins)
- Track when plugin was added to session

**SESSION-04:** Session Prep mode displays recent sessions with plugin lists
- Query recent sessions from database
- Display as cards or list
- Show associated plugins for each session

**SESSION-05:** User can view "plugins used in this session" detail
- Expandable session details
- List all plugins in chronological order
- Link to plugin detail view

**SESSION-06:** Sessions are stored in database with timestamps
- Database migration for sessions table
- Timestamps for created_at, updated_at
- Proper foreign key relationships

### Discovery Features (DISC-*)

**DISC-01:** Explore mode shows plugins not used recently (6+ months)
- Query plugins with no recent session associations
- Calculate "days since last used"
- Highlight forgotten plugins

**DISC-02:** Explore mode displays usage statistics (most/least used plugins)
- Count sessions per plugin
- Sort by usage frequency
- Display usage metrics (total sessions, last used date)

**DISC-03:** Explore mode groups plugins by vendor with usage counts
- Group by manufacturer field
- Aggregate usage stats per vendor
- Display vendor cards with plugin counts

**DISC-04:** User can explore all plugins from specific vendor
- Clickable vendor cards
- Filter to show only selected vendor
- Return to vendor list

**DISC-05:** Explore mode suggests forgotten/rediscovered plugins
- Algorithm: no usage in 6+ months + high rating
- "Rediscover these gems" section
- Prioritize favorites and highly rated plugins

---

## Database Schema Design

### New Tables Required

#### 1. `sessions` Table
```sql
CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  project_name TEXT,
  description TEXT,
  date TEXT NOT NULL,  -- ISO 8601 format
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  is_active INTEGER DEFAULT 0  -- 0 = archived, 1 = current session
);

CREATE INDEX idx_sessions_date ON sessions(date DESC);
CREATE INDEX idx_sessions_active ON sessions(is_active);
```

**Design decisions:**
- `id`: UUID for uniqueness
- `name`: User-friendly session name ("Mixing Track 3")
- `project_name`: Optional DAW project name
- `description`: Optional notes about session
- `date`: Session date (separate from created_at for backdating)
- `is_active`: Flag for "current session" vs archived sessions
- Indexes on date and is_active for fast recent session queries

#### 2. `session_plugins` Table (Join Table)
```sql
CREATE TABLE session_plugins (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,
  plugin_id TEXT NOT NULL,
  added_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  notes TEXT,  -- Optional per-session plugin notes
  FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE,
  FOREIGN KEY (plugin_id) REFERENCES plugins(id) ON DELETE CASCADE,
  UNIQUE(session_id, plugin_id)
);

CREATE INDEX idx_session_plugins_session ON session_plugins(session_id);
CREATE INDEX idx_session_plugins_plugin ON session_plugins(plugin_id);
CREATE INDEX idx_session_plugins_added ON session_plugins(added_at);
```

**Design decisions:**
- Many-to-many relationship (sessions ↔ plugins)
- `added_at`: Track when plugin was added to session (for chronological order)
- `notes`: Per-session plugin notes ("Used for bass synth in verse")
- UNIQUE constraint prevents duplicate plugin entries in same session
- Indexes for fast lookups in both directions

### Migration Strategy

**New migration:** `migrateV10()`
- Check if `sessions` table exists
- Create `sessions` table if missing
- Create `session_plugins` table if missing
- Add indexes
- No data migration needed (fresh feature)

---

## UI Component Design

### Session Prep Mode (`SessionPrepView.tsx`)

**Layout:**
```
┌─────────────────────────────────────────┐
│  Session Prep                           │
│  ┌─────────────────────────────────┐   │
│  │ Create New Session              │   │
│  │ [Project Name Input]            │   │
│  │ [Date Picker] [Create Button]   │   │
│  └─────────────────────────────────┘   │
│                                         │
│  Recent Sessions                        │
│  ┌─────────────────────────────────┐   │
│  │ 📋 Mixing Track 3                │   │
│  │ Jan 18, 2025 • 5 plugins        │   │
│  │ [View Details] [Archive]        │   │
│  └─────────────────────────────────┘   │
│  ┌─────────────────────────────────┐   │
│  │ 📋 Recording Session             │   │
│  │ Jan 15, 2025 • 8 plugins        │   │
│  └─────────────────────────────────┘   │
└─────────────────────────────────────────┘
```

**Components needed:**
1. `SessionCreateForm` - Create new session
2. `SessionCard` - Display session summary
3. `SessionDetailModal` - Expandable session details with plugin list
4. `SessionPluginList` - List of plugins used in session

**State management:**
- New Zustand store: `useSessionStore`
- Methods: `createSession`, `loadSessions`, `addPluginToSession`, `removePluginFromSession`, `archiveSession`

### Explore Mode (`ExploreView.tsx`)

**Layout:**
```
┌─────────────────────────────────────────┐
│  Explore                                │
│                                         │
│  📊 Usage Statistics                    │
│  ┌─────────────────────────────────┐   │
│  │ Most Used: Serum (24 sessions)  │   │
│  │ Least Used: Omnisphere (1 sess) │   │
│  │ Never Used: 12 plugins          │   │
│  └─────────────────────────────────┘   │
│                                         │
│  🔍 Rediscover These Gems               │
│  ┌─────────────────────────────────┐   │
│  │ ⭐ FabFilter Pro-Q 3              │   │
│  │ Last used: 8 months ago         │   │
│  │ [View Plugin]                   │   │
│  └─────────────────────────────────┘   │
│                                         │
│  🏢 By Vendor                           │
│  ┌───────┐ ┌───────┐ ┌───────┐        │
│  │ Native│ │ Waves │ │ Valhalla│      │
│  │  24   │ │  18   │ │   8    │      │
│  └───────┘ └───────┘ └───────┘        │
└─────────────────────────────────────────┘
```

**Components needed:**
1. `UsageStatsCard` - Overall statistics
2. `RediscoveryList` - Forgotten plugins with high ratings
3. `VendorGrid` - Vendor cards with counts
4. `VendorDetailView` - All plugins from selected vendor

**Queries needed:**
- Most/least used plugins (COUNT sessions)
- Plugins not used in 6+ months
- Plugins grouped by manufacturer
- Never-used plugins

---

## Technical Patterns

### Pattern 1: Session Management Store

```typescript
// src/renderer/src/store/useSessionStore.ts
import { create } from 'zustand'
import { Session, SessionPlugin } from '../../../shared/types'

interface SessionState {
  sessions: Session[]
  currentSession: Session | null
  isLoading: boolean
  
  // Actions
  loadSessions: () => Promise<void>
  createSession: (name: string, projectName?: string, date?: string) => Promise<void>
  addPluginToSession: (sessionId: string, pluginId: string) => Promise<void>
  removePluginFromSession: (sessionId: string, pluginId: string) => Promise<void>
  setCurrentSession: (sessionId: string | null) => void
  archiveSession: (sessionId: string) => void
}

export const useSessionStore = create<SessionState>((set, get) => ({
  sessions: [],
  currentSession: null,
  isLoading: false,
  
  loadSessions: async () => {
    set({ isLoading: true })
    const sessions = await window.api.sessions.getAll()
    set({ sessions, isLoading: false })
  },
  
  createSession: async (name, projectName, date) => {
    const session = await window.api.sessions.create(name, projectName, date)
    set({ sessions: [session, ...get().sessions] })
  },
  
  // ... other methods
}))
```

### Pattern 2: IPC Handlers for Sessions

```typescript
// src/main/ipc/sessionHandlers.ts
import { ipcMain } from 'electron'
import { v4 as uuidv4 } from 'uuid'
import { DatabaseManager } from '../db/DatabaseManager'

export function registerSessionHandlers(dbManager: DatabaseManager): void {
  ipcMain.handle('sessions:getAll', async () => {
    return dbManager.getAllSessions()
  })
  
  ipcMain.handle('sessions:create', async (_, name: string, projectName?: string, date?: string) => {
    return dbManager.createSession(name, projectName, date)
  })
  
  ipcMain.handle('sessions:addPlugin', async (_, sessionId: string, pluginId: string) => {
    return dbManager.addPluginToSession(sessionId, pluginId)
  })
  
  // ... other handlers
}
```

### Pattern 3: Discovery Queries

```typescript
// In DatabaseManager.ts
public getUnusedPlugins(monthsThreshold: number = 6): Plugin[] {
  const cutoffDate = new Date()
  cutoffDate.setMonth(cutoffDate.getMonth() - monthsThreshold)
  
  const sql = `
    SELECT p.*
    FROM plugins p
    LEFT JOIN session_plugins sp ON p.id = sp.plugin_id
    LEFT JOIN sessions s ON sp.session_id = s.id
    WHERE s.date IS NULL OR s.date < ?
    GROUP BY p.id
    ORDER BY p.rating DESC, p.name ASC
  `
  
  return this.db.prepare(sql).all(cutoffDate.toISOString())
}

public getPluginUsageStats(): Array<{ plugin_id: string, session_count: number }> {
  const sql = `
    SELECT 
      p.id as plugin_id,
      p.name,
      p.manufacturer,
      COUNT(DISTINCT sp.session_id) as session_count,
      MAX(s.date) as last_used
    FROM plugins p
    LEFT JOIN session_plugins sp ON p.id = sp.plugin_id
    LEFT JOIN sessions s ON sp.session_id = s.id
    GROUP BY p.id
    ORDER BY session_count DESC
  `
  
  return this.db.prepare(sql).all()
}
```

---

## Implementation Strategy

### Wave 1: Database Foundation (Plan 03-01)
1. Add Session and SessionPlugin types to shared/types.ts
2. Create migrateV10() in DatabaseManager.ts
3. Add database methods: createSession, getAllSessions, addPluginToSession, etc.
4. Create IPC handlers for sessions
5. Add IPC types to preload.ts

**Verification:**
- TypeScript compiles
- Database migration runs successfully
- IPC handlers are registered

### Wave 2: Session Prep Mode (Plan 03-02)
1. Create useSessionStore (Zustand)
2. Build SessionCreateForm component
3. Build SessionCard component
4. Build SessionDetailModal component
5. Replace SessionPrepView.tsx placeholder with full implementation
6. Wire up IPC calls to backend

**Verification:**
- Can create new sessions
- Can view recent sessions
- Can add plugins to sessions
- Session data persists across app restarts

### Wave 3: Explore Mode (Plan 03-03)
1. Add discovery query methods to DatabaseManager
2. Create useDiscoveryStore (Zustand) for analytics
3. Build UsageStatsCard component
4. Build RediscoveryList component
5. Build VendorGrid and VendorDetailView components
6. Replace ExploreView.tsx placeholder with full implementation

**Verification:**
- Usage statistics display correctly
- Unused plugins are identified (6+ months)
- Vendor grouping works
- Rediscovery suggestions appear

### Wave 4: Integration & Polish (Plan 03-04)
1. Add "Add to Session" action to plugin detail drawer
2. Update MaintenanceView to show session stats
3. Add session count to plugin cards
4. Polish UI with loading states and empty states
5. Add toast notifications for session actions

**Verification:**
- Can add plugins to sessions from detail drawer
- Session integration feels natural
- No UI glitches or loading issues
- User feedback is clear

### Wave 5: Human Verification (Plan 03-05)
- Manual testing of all session tracking features
- Manual testing of all discovery features
- Verify database migrations
- Confirm no regressions in existing modes

---

## Edge Cases & Considerations

### Edge Case 1: Empty States
- No sessions created yet → Show onboarding message
- Session with no plugins → Show "No plugins added yet"
- No plugins unused → "All plugins recently used!"

### Edge Case 2: Performance
- 100+ sessions → Paginate or virtual scroll
- Complex discovery queries → Add database indexes (already planned)
- Large plugin lists in session → Virtual scroll (TanStack already available)

### Edge Case 3: Data Integrity
- Deleting plugin with session associations → CASCADE delete (handled by FK)
- Deleting session → Remove session_plugins entries (handled by CASCADE)
- Invalid dates → Validate before creating session

### Edge Case 4: User Workflow
- Current session vs archived sessions → Use is_active flag
- Multiple sessions on same day → Allow, differentiate by name
- Backdating sessions → Allow custom date in creation form

---

## Success Criteria

After Phase 3 completion, the following must be TRUE:

1. ✅ User can create named sessions with project names and dates
2. ✅ User can add plugins to sessions and view session details
3. ✅ Session Prep mode displays recent sessions with plugin counts
4. ✅ Explore mode shows plugins not used in 6+ months
5. ✅ Explore mode displays usage statistics and vendor grouping
6. ✅ Sessions persist in database with proper timestamps
7. ✅ Discovery features suggest forgotten high-rated plugins
8. ✅ No regressions in existing modes (Make a Sound, Find a Sound, Maintenance)

---

## Dependencies

**External:**
- None (uses existing Electron/React/SQLite stack)

**Internal:**
- Phase 2 must be complete (5-mode infrastructure in place)
- Existing plugin database and tagging system
- Existing Zustand store patterns

**Nice-to-Have (Not Required):**
- Date picker component (can use native HTML5 date input)
- Chart library for usage stats (can use simple bars/counts)

---

## Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Database migration fails on existing installs | High | Test migration with dev and production databases, add rollback logic |
| Session tracking adds too much complexity | Medium | Keep initial implementation simple, iterate based on feedback |
| Discovery queries are slow | Medium | Add proper indexes, limit result sets, use pagination |
| Users don't adopt session tracking | Low | Make it optional, provide clear value in Explore mode rediscovery |

---

## Open Questions

1. **Session duration tracking?**
   - Decision: Not in Phase 3 (manual entry only)
   - Rationale: Requires background tracking, adds complexity

2. **Auto-archive old sessions?**
   - Decision: Not in Phase 3 (manual archive only)
   - Rationale: User should control archival

3. **Export session reports?**
   - Decision: Not in Phase 3
   - Rationale: Phase 4 feature (knowledge base export)

4. **Session templates?**
   - Decision: Not in Phase 3
   - Rationale: Wait for user feedback on basic sessions first

---

*Research completed: 2025-01-18*
*Ready for plan creation*