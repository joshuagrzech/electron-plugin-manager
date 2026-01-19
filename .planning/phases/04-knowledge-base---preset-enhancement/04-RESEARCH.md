# Phase 4: Knowledge Base & Preset Enhancement - Research

**Researched:** 2026-01-19
**Domain:** Full-text search, multi-field documentation, preset discovery
**Confidence:** HIGH

## Summary

Phase 4 adds knowledge base fields to plugins (description, how-to guide, best practices) and enhances preset discovery with full-text search and tag filtering. The standard approach uses SQLite FTS5 for searchable content, multiple textarea fields for knowledge base editing, and existing shadcn/ui components for consistent UI.

The current codebase already has the foundation: better-sqlite3 for database access, a simple NoteEditor component pattern, PresetBrowser with tag filtering UI, and shadcn/ui components via Radix UI primitives. This phase extends these patterns rather than introducing new technologies.

**Primary recommendation:** Use SQLite FTS5 virtual tables for full-text search across plugin knowledge base fields and preset data, add new database columns for knowledge base content, and extend existing UI patterns with shadcn/ui textarea components.

## Standard Stack

The established libraries/tools for this domain:

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| better-sqlite3 | 12.6.0 | SQLite database with FTS5 support | Already in use, native FTS5 extension included, synchronous API matches Electron main process |
| SQLite FTS5 | Built-in | Full-text search virtual tables | Native SQLite extension, efficient text indexing, BM25 ranking, snippet/highlight functions |
| react-textarea-autosize | Latest (1.3KB) | Auto-resizing textarea | Lightweight, drop-in replacement for textarea, standard for multi-line text input |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| Radix UI Primitives | 1.x (in use) | Headless UI components | Already used for dialog, accordion, tabs - no new dependency |
| shadcn/ui patterns | - | Pre-styled UI components | Project already uses shadcn/ui components (button, badge, dialog, tabs) |
| Lucide React | 0.562.0 (in use) | Icons for search, filter UI | Already in use for Search, Filter icons |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| FTS5 | Lunr.js (client-side) | Client-side search requires loading all data to renderer, slower for large datasets, no persistent index |
| FTS5 | ElasticSearch/MeiliSearch | Overkill for desktop app, requires separate server process, complex setup |
| react-textarea-autosize | @uiw/react-md-editor (4.6KB) | Adds markdown preview/toolbar, minimal size increase, consider if rich formatting needed |
| Plain textarea | MDXEditor (851KB) | Too heavy (851KB gzipped), feature-rich but excessive for simple knowledge base fields |

**Installation:**
```bash
npm install react-textarea-autosize
# No other packages needed - FTS5 is built into SQLite, shadcn/ui components already present
```

## Architecture Patterns

### Recommended Database Schema Extensions

**Knowledge Base Fields (plugins table):**
```sql
-- Add to existing plugins table via migration
ALTER TABLE plugins ADD COLUMN description TEXT;      -- What it does
ALTER TABLE plugins ADD COLUMN how_to TEXT;           -- How to use it
ALTER TABLE plugins ADD COLUMN best_practices TEXT;   -- Dos and don'ts
-- notes field already exists for personal notes (KB-04)
```

**FTS5 Virtual Table for Search:**
```sql
-- Create FTS5 index for searchable plugin content
CREATE VIRTUAL TABLE plugins_fts USING fts5(
  name,
  manufacturer,
  description,
  how_to,
  best_practices,
  notes,
  content='plugins',
  content_rowid='rowid'
);

-- Create triggers to keep FTS5 in sync
CREATE TRIGGER plugins_ai AFTER INSERT ON plugins BEGIN
  INSERT INTO plugins_fts(rowid, name, manufacturer, description, how_to, best_practices, notes)
  VALUES (new.rowid, new.name, new.manufacturer, new.description, new.how_to, new.best_practices, new.notes);
END;

CREATE TRIGGER plugins_ad AFTER DELETE ON plugins BEGIN
  INSERT INTO plugins_fts(plugins_fts, rowid, name, manufacturer, description, how_to, best_practices, notes)
  VALUES('delete', old.rowid, old.name, old.manufacturer, old.description, old.how_to, old.best_practices, old.notes);
END;

CREATE TRIGGER plugins_au AFTER UPDATE ON plugins BEGIN
  INSERT INTO plugins_fts(plugins_fts, rowid, name, manufacturer, description, how_to, best_practices, notes)
  VALUES('delete', old.rowid, old.name, old.manufacturer, old.description, old.how_to, old.best_practices, old.notes);
  INSERT INTO plugins_fts(rowid, name, manufacturer, description, how_to, best_practices, notes)
  VALUES (new.rowid, new.name, new.manufacturer, new.description, new.how_to, new.best_practices, new.notes);
END;
```

**Preset Search (extend existing presets table):**
```sql
-- Presets table already has: name, notes, category, tags
-- Create FTS5 index for preset search
CREATE VIRTUAL TABLE presets_fts USING fts5(
  name,
  notes,
  category,
  content='presets',
  content_rowid='rowid'
);
-- Similar triggers for presets_fts (follow plugins_fts pattern)
```

### Pattern 1: Knowledge Base Editor (Tab-based Multi-field)
**What:** Tabbed interface for different knowledge base fields in plugin detail drawer
**When to use:** Plugin detail view (existing DetailDrawer component)
**Example:**
```typescript
// Source: Adapted from existing NoteEditor pattern + shadcn/ui Tabs
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import TextareaAutosize from 'react-textarea-autosize'

interface KnowledgeBaseEditorProps {
  plugin: Plugin
  onUpdate: (field: string, value: string) => void
}

export function KnowledgeBaseEditor({ plugin, onUpdate }: KnowledgeBaseEditorProps) {
  const [localValues, setLocalValues] = useState({
    description: plugin.description || '',
    how_to: plugin.how_to || '',
    best_practices: plugin.best_practices || '',
    notes: plugin.notes || ''
  })

  // Debounced update (follow existing NoteEditor pattern)
  useEffect(() => {
    const timer = setTimeout(() => {
      Object.entries(localValues).forEach(([field, value]) => {
        if (value !== plugin[field]) {
          onUpdate(field, value)
        }
      })
    }, 500)
    return () => clearTimeout(timer)
  }, [localValues, plugin, onUpdate])

  return (
    <Tabs defaultValue="description" className="w-full">
      <TabsList className="grid w-full grid-cols-4">
        <TabsTrigger value="description">Description</TabsTrigger>
        <TabsTrigger value="how_to">How To</TabsTrigger>
        <TabsTrigger value="best_practices">Best Practices</TabsTrigger>
        <TabsTrigger value="notes">Notes</TabsTrigger>
      </TabsList>
      <TabsContent value="description">
        <TextareaAutosize
          minRows={3}
          maxRows={12}
          value={localValues.description}
          onChange={(e) => setLocalValues(prev => ({ ...prev, description: e.target.value }))}
          placeholder="What does this plugin do? (e.g., 'Analog-modeled compressor with VCA, FET, and Opto modes')"
          className="w-full bg-secondary/50 border border-border rounded-md p-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
        />
      </TabsContent>
      {/* Similar TabsContent for how_to, best_practices, notes */}
    </Tabs>
  )
}
```

### Pattern 2: FTS5 Search Query
**What:** Full-text search with relevance ranking and snippet highlighting
**When to use:** Search across plugin knowledge base, preset names/notes
**Example:**
```typescript
// Source: https://www.sqlite.org/fts5.html + better-sqlite3 patterns
// In DatabaseManager.ts

public searchPlugins(query: string, limit: number = 50): Plugin[] {
  // FTS5 query with BM25 ranking and snippet extraction
  const stmt = this.db.prepare(`
    SELECT
      p.*,
      snippet(plugins_fts, 2, '<mark>', '</mark>', '...', 32) as description_snippet,
      bm25(plugins_fts, 1.0, 1.0, 10.0, 8.0, 5.0, 3.0) as rank
    FROM plugins p
    JOIN plugins_fts ON p.rowid = plugins_fts.rowid
    WHERE plugins_fts MATCH ?
    ORDER BY rank
    LIMIT ?
  `)

  return stmt.all(query, limit) as Plugin[]
}

// Column weights for bm25():
// name: 10.0 (highest - exact name matches very important)
// manufacturer: 8.0 (high - searching by vendor common)
// description: 5.0 (medium - descriptive content)
// how_to: 3.0 (medium-low - detailed instructions)
// best_practices: 3.0
// notes: 1.0 (lowest - personal notes less relevant for global search)
```

### Pattern 3: Preset Search with Tag Filtering
**What:** Combine FTS5 text search with tag-based filtering
**When to use:** "Find a Sound" mode (existing PresetBrowser component)
**Example:**
```typescript
// Source: Extend existing PresetBrowser filteredPresets pattern
// In DatabaseManager.ts

public searchPresets(
  textQuery: string | null,
  tagFilters: string[],
  limit: number = 100
): Preset[] {
  if (!textQuery && tagFilters.length === 0) {
    // No filters - return all presets
    return this.getAllPresets()
  }

  if (textQuery && tagFilters.length === 0) {
    // Text search only - use FTS5
    const stmt = this.db.prepare(`
      SELECT p.*, bm25(presets_fts) as rank
      FROM presets p
      JOIN presets_fts ON p.rowid = presets_fts.rowid
      WHERE presets_fts MATCH ?
      ORDER BY rank
      LIMIT ?
    `)
    return stmt.all(textQuery, limit).map(r => this.mapPreset(r))
  }

  if (!textQuery && tagFilters.length > 0) {
    // Tag filtering only (existing logic)
    const placeholders = tagFilters.map(() => '?').join(',')
    const stmt = this.db.prepare(`
      SELECT p.* FROM presets p
      WHERE p.id IN (
        SELECT pt.preset_id FROM preset_tags pt
        JOIN tags t ON pt.tag_id = t.id
        WHERE t.name IN (${placeholders})
        GROUP BY pt.preset_id
        HAVING COUNT(DISTINCT t.id) = ?
      )
      ORDER BY p.name
      LIMIT ?
    `)
    return stmt.all(...tagFilters, tagFilters.length, limit).map(r => this.mapPreset(r))
  }

  // Combined text + tag filtering
  const placeholders = tagFilters.map(() => '?').join(',')
  const stmt = this.db.prepare(`
    SELECT p.*, bm25(presets_fts) as rank
    FROM presets p
    JOIN presets_fts ON p.rowid = presets_fts.rowid
    WHERE presets_fts MATCH ?
      AND p.id IN (
        SELECT pt.preset_id FROM preset_tags pt
        JOIN tags t ON pt.tag_id = t.id
        WHERE t.name IN (${placeholders})
        GROUP BY pt.preset_id
        HAVING COUNT(DISTINCT t.id) = ?
      )
    ORDER BY rank
    LIMIT ?
  `)
  return stmt.all(textQuery, ...tagFilters, tagFilters.length, limit).map(r => this.mapPreset(r))
}
```

### Pattern 4: Preset Location Management UI
**What:** Display and manage preset file paths (factory vs user, multiple user paths)
**When to use:** Plugin detail view, preset path configuration
**Example:**
```typescript
// Source: Existing plugin_preset_paths table + DetailDrawer pattern
interface PresetLocationManagerProps {
  plugin: Plugin
  onAddPath: (path: string, type: 'factory' | 'user') => void
  onRemovePath: (path: string) => void
}

export function PresetLocationManager({ plugin, onAddPath, onRemovePath }: PresetLocationManagerProps) {
  return (
    <div className="space-y-4">
      <div>
        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Factory Presets
        </label>
        {plugin.factory_preset_path ? (
          <div className="flex items-center gap-2 mt-2 p-2 bg-secondary/30 rounded border border-border/50">
            <span className="text-sm font-mono flex-1">{plugin.factory_preset_path}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onRemovePath(plugin.factory_preset_path!)}
            >
              Remove
            </Button>
          </div>
        ) : (
          <Button variant="outline" size="sm" onClick={() => selectFolder('factory')}>
            Set Factory Path
          </Button>
        )}
      </div>

      <div>
        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          User Presets ({plugin.user_preset_paths?.length || 0})
        </label>
        <div className="space-y-2 mt-2">
          {plugin.user_preset_paths?.map(path => (
            <div key={path} className="flex items-center gap-2 p-2 bg-secondary/30 rounded border border-border/50">
              <span className="text-sm font-mono flex-1">{path}</span>
              <Button variant="ghost" size="sm" onClick={() => onRemovePath(path)}>
                Remove
              </Button>
            </div>
          ))}
          <Button variant="outline" size="sm" onClick={() => selectFolder('user')}>
            Add User Path
          </Button>
        </div>
      </div>
    </div>
  )
}
```

### Anti-Patterns to Avoid
- **Loading all presets to renderer for client-side search:** FTS5 search should happen in main process via IPC, only send filtered results to renderer
- **Separate FTS5 table without triggers:** Always use triggers to keep FTS5 in sync with content table, or index becomes stale
- **Complex markdown/WYSIWYG editors:** Plain textarea with autosize is sufficient, markdown rendering adds complexity for minimal benefit
- **Real-time search on every keystroke:** Debounce search queries (300-500ms), FTS5 is fast but unnecessary to query on every character

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Full-text search | Custom string matching with LIKE | SQLite FTS5 | Edge cases: stemming, tokenization, relevance ranking, phrase queries, prefix matching - FTS5 handles all |
| Textarea auto-resize | Manual height calculation with refs | react-textarea-autosize | Browser inconsistencies, scrollHeight edge cases, performance optimization already solved |
| Search result highlighting | String replace with regex | FTS5 snippet() function | Handles phrase boundaries, escaping, multi-word matches, context windows correctly |
| Search relevance ranking | Count occurrences | FTS5 bm25() function | BM25 algorithm accounts for term frequency, inverse document frequency, field length normalization |
| Tag filtering SQL | Manual array operations | SQL IN with GROUP BY HAVING | Handles multiple tags efficiently, database-optimized, avoids N+1 queries |

**Key insight:** SQLite FTS5 is a production-grade search engine built into the database - leverage it rather than reimplementing search logic in application code.

## Common Pitfalls

### Pitfall 1: FTS5 Trigger Synchronization
**What goes wrong:** FTS5 index becomes stale when content table updates bypass triggers
**Why it happens:** Direct SQL updates to plugins table don't automatically update plugins_fts virtual table
**How to avoid:**
- Always use application-level update methods (e.g., `updatePluginAnnotations()`) that work with real tables
- SQLite triggers handle FTS5 sync automatically
- Never manually manipulate FTS5 virtual tables except via special commands (`INSERT INTO plugins_fts(plugins_fts) VALUES('rebuild')`)
**Warning signs:** Search returns outdated results, newly added knowledge base content doesn't appear in search

### Pitfall 2: FTS5 Query Syntax Errors
**What goes wrong:** User search input with special characters breaks FTS5 MATCH operator
**Why it happens:** FTS5 has special syntax for phrases (""), boolean operators (AND, OR, NOT), prefix (*), column filters (colname:)
**How to avoid:**
- For simple search, quote the entire query: `MATCH '"' || ? || '"'` treats input as literal phrase
- For advanced search, validate/escape special characters or provide explicit query builder UI
- Catch FTS5 syntax errors and fall back to quoted phrase search
**Warning signs:** Database errors with user input containing quotes, colons, asterisks

### Pitfall 3: Large Textarea Performance (Unnecessary Re-renders)
**What goes wrong:** Controlled textarea re-renders on every keystroke, laggy typing experience
**Why it happens:** Parent component re-renders trigger textarea re-render even when value unchanged
**How to avoid:**
- Use local state in textarea component with debounced updates to parent (existing NoteEditor pattern)
- React.memo() on textarea component to prevent unnecessary re-renders
- react-textarea-autosize handles resize efficiently, but controlled value still needs optimization
**Warning signs:** Typing feels laggy in long text fields, CPU spikes during typing

### Pitfall 4: Search Performance with Large Datasets
**What goes wrong:** Search becomes slow with thousands of plugins/presets
**Why it happens:** FTS5 index not optimized, returning too many results, complex queries
**How to avoid:**
- Run `INSERT INTO plugins_fts(plugins_fts) VALUES('optimize')` periodically to merge b-trees
- Always use LIMIT in search queries (50-100 results max)
- Use pagination or virtual scrolling for result display
- Column weighting in bm25() focuses on most relevant fields
**Warning signs:** Search takes >500ms, UI freezes during search

### Pitfall 5: Preset Path Validation
**What goes wrong:** User sets invalid preset paths, scanning fails silently
**Why it happens:** Paths typed manually, files moved/deleted after configuration
**How to avoid:**
- Use Electron dialog.showOpenDialog() for folder selection (validates path exists)
- Test path accessibility before saving: `fs.accessSync(path, fs.constants.R_OK)`
- Display warning icon for configured paths that no longer exist
- Provide "rescan" action to rediscover presets
**Warning signs:** Preset count doesn't increase after setting path, no error messages shown

## Code Examples

Verified patterns from official sources and existing codebase:

### FTS5 Table Creation and Triggers
```sql
-- Source: https://www.sqlite.org/fts5.html (External Content Tables section)
-- Adapted for plugins knowledge base

-- Main content table (already exists, add columns via migration)
-- ALTER TABLE plugins ADD COLUMN description TEXT;
-- ALTER TABLE plugins ADD COLUMN how_to TEXT;
-- ALTER TABLE plugins ADD COLUMN best_practices TEXT;

-- FTS5 virtual table
CREATE VIRTUAL TABLE plugins_fts USING fts5(
  name,
  manufacturer,
  description,
  how_to,
  best_practices,
  notes,
  content='plugins',
  content_rowid='rowid'
);

-- Synchronization triggers
CREATE TRIGGER plugins_ai AFTER INSERT ON plugins BEGIN
  INSERT INTO plugins_fts(rowid, name, manufacturer, description, how_to, best_practices, notes)
  VALUES (new.rowid, new.name, new.manufacturer, new.description, new.how_to, new.best_practices, new.notes);
END;

CREATE TRIGGER plugins_ad AFTER DELETE ON plugins BEGIN
  INSERT INTO plugins_fts(plugins_fts, rowid, name, manufacturer, description, how_to, best_practices, notes)
  VALUES('delete', old.rowid, old.name, old.manufacturer, old.description, old.how_to, old.best_practices, old.notes);
END;

CREATE TRIGGER plugins_au AFTER UPDATE ON plugins BEGIN
  INSERT INTO plugins_fts(plugins_fts, rowid, name, manufacturer, description, how_to, best_practices, notes)
  VALUES('delete', old.rowid, old.name, old.manufacturer, old.description, old.how_to, old.best_practices, old.notes);
  INSERT INTO plugins_fts(rowid, name, manufacturer, description, how_to, best_practices, notes)
  VALUES (new.rowid, new.name, new.manufacturer, new.description, new.how_to, new.best_practices, new.notes);
END;
```

### FTS5 Search with BM25 Ranking
```typescript
// Source: https://www.sqlite.org/fts5.html (Sorting by Auxiliary Function Results section)
// In DatabaseManager.ts

public searchPlugins(query: string, limit: number = 50): (Plugin & { rank: number })[] {
  const stmt = this.db.prepare(`
    SELECT
      p.*,
      bm25(plugins_fts, 10.0, 8.0, 5.0, 3.0, 3.0, 1.0) as rank
    FROM plugins p
    JOIN plugins_fts ON p.rowid = plugins_fts.rowid
    WHERE plugins_fts MATCH ?
    ORDER BY rank
    LIMIT ?
  `)

  const results = stmt.all(query, limit) as (Plugin & { rank: number })[]

  // Map results with tags and preset paths (follow existing getAllPlugins pattern)
  return results.map(row => {
    const tags = this.db.prepare(`
      SELECT t.name FROM tags t
      JOIN plugin_tags pt ON t.id = pt.tag_id
      WHERE pt.plugin_id = ?
    `).all(row.id) as { name: string }[]

    const paths = this.db.prepare(`
      SELECT path, type FROM plugin_preset_paths
      WHERE plugin_id = ?
    `).all(row.id) as { path: string; type: string }[]

    return {
      ...row,
      tags: tags.map(t => t.name),
      factory_preset_path: paths.find(p => p.type === 'factory')?.path,
      user_preset_paths: paths.filter(p => p.type === 'user').map(p => p.path)
    }
  })
}
```

### Auto-resize Textarea Component
```typescript
// Source: https://github.com/Andarist/react-textarea-autosize + existing NoteEditor pattern
// In KnowledgeBaseField.tsx

import React, { useEffect, useState } from 'react'
import TextareaAutosize from 'react-textarea-autosize'

interface KnowledgeBaseFieldProps {
  value: string
  onChange: (value: string) => void
  placeholder: string
  label: string
}

export const KnowledgeBaseField: React.FC<KnowledgeBaseFieldProps> = ({
  value,
  onChange,
  placeholder,
  label
}) => {
  const [localValue, setLocalValue] = useState(value)

  // Sync with external updates
  useEffect(() => {
    setLocalValue(value)
  }, [value])

  // Debounce updates (500ms, same as existing NoteEditor)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (localValue !== value) {
        onChange(localValue)
      }
    }, 500)
    return () => clearTimeout(timer)
  }, [localValue, onChange, value])

  return (
    <div className="space-y-2">
      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
        {label}
      </label>
      <TextareaAutosize
        minRows={3}
        maxRows={12}
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-secondary/50 border border-border rounded-md p-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none transition-all"
      />
    </div>
  )
}
```

### IPC Handlers for Search
```typescript
// Source: Existing IPC handler patterns in main/index.ts
// Add to existing IPC registration

import { ipcMain } from 'electron'

// Search plugins knowledge base
ipcMain.handle('plugins:search', async (_event, query: string, limit?: number) => {
  return dbManager.searchPlugins(query, limit || 50)
})

// Search presets with optional tag filters
ipcMain.handle('presets:search', async (_event, textQuery: string | null, tagFilters: string[], limit?: number) => {
  return dbManager.searchPresets(textQuery, tagFilters, limit || 100)
})

// Update plugin knowledge base fields
ipcMain.handle('plugins:updateKnowledgeBase', async (_event, id: string, updates: {
  description?: string
  how_to?: string
  best_practices?: string
}) => {
  // Extend existing updatePluginAnnotations to handle new fields
  dbManager.updatePluginAnnotations(id, updates)
})
```

### Zustand Store Extension for Search
```typescript
// Source: Existing usePluginStore.ts pattern
// In usePluginStore.ts

interface PluginStore {
  // ... existing state ...
  searchQuery: string
  searchResults: Plugin[]
  isSearching: boolean

  // ... existing actions ...
  setSearchQuery: (query: string) => void
  searchPlugins: (query: string) => Promise<void>
  clearSearch: () => void
}

export const usePluginStore = create<PluginStore>((set, get) => ({
  // ... existing state ...
  searchQuery: '',
  searchResults: [],
  isSearching: false,

  // ... existing actions ...
  setSearchQuery: (query) => set({ searchQuery: query }),

  searchPlugins: async (query) => {
    if (!query.trim()) {
      set({ searchResults: [], searchQuery: '' })
      return
    }

    set({ isSearching: true, searchQuery: query })
    try {
      const results = await window.api.searchPlugins(query)
      set({ searchResults: results })
    } catch (error) {
      console.error('Search failed:', error)
      set({ searchResults: [] })
    } finally {
      set({ isSearching: false })
    }
  },

  clearSearch: () => set({ searchQuery: '', searchResults: [] })
}))
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Client-side filter with .includes() | SQLite FTS5 full-text search | FTS5 stable since SQLite 3.9.0 (2015) | Faster search, relevance ranking, phrase/prefix queries, scales to thousands of items |
| Fixed-height textarea | react-textarea-autosize | Standard since ~2015 | Better UX, no manual scrolling, natural expansion with content |
| Single "notes" field | Structured knowledge base (description, how-to, best practices) | Contemporary pattern | Better organization, field-specific search weighting, clearer purpose |
| Manual SQL for tag filtering | Prepared statements with GROUP BY HAVING | SQL standard practice | Safe from injection, optimized query plan, handles multiple tags correctly |

**Deprecated/outdated:**
- **FTS3/FTS4:** Use FTS5 (improved ranking, better Unicode support, smaller index size)
- **LIKE '%search%' for text search:** Use FTS5 MATCH operator (proper tokenization, much faster)
- **Loading all data to renderer for filtering:** Use main process database queries with IPC (keeps renderer lightweight, handles large datasets)

## Open Questions

Things that couldn't be fully resolved:

1. **Should knowledge base fields support markdown rendering?**
   - What we know: Simple textarea is sufficient for plain text, react-textarea-autosize provides good UX
   - What's unclear: Whether users will want rich formatting (bold, lists, links) in how-to guides
   - Recommendation: Start with plain text, add @uiw/react-md-editor (4.6KB) in future iteration if users request it. Display could use simple react-markdown for rendering without editor complexity.

2. **How to handle preset file location changes when plugin is updated/reinstalled?**
   - What we know: Preset paths stored in plugin_preset_paths table, paths can become invalid
   - What's unclear: Best UX for notifying user and re-discovering paths
   - Recommendation: Add validation check on preset scan, show warning badge in UI for plugins with invalid paths, provide "fix paths" action that re-prompts for folder selection

3. **Should FTS5 search support query syntax (AND/OR/phrases) or just simple text?**
   - What we know: FTS5 supports advanced syntax, but special characters can cause errors
   - What's unclear: Whether users will want/understand advanced syntax vs simple text search
   - Recommendation: Start with quoted phrase search (treats all input as literal text), add "Advanced Search" toggle later if power users request it. Document that advanced mode supports "plugin AND compressor", "\"exact phrase\"", etc.

## Sources

### Primary (HIGH confidence)
- [SQLite FTS5 Extension - Official Documentation](https://www.sqlite.org/fts5.html) - Table creation, query syntax, ranking, triggers
- [react-textarea-autosize GitHub](https://github.com/Andarist/react-textarea-autosize) - Installation, usage, features
- Existing codebase patterns:
  - `/src/main/db/DatabaseManager.ts` - Migration pattern, query patterns, better-sqlite3 usage
  - `/src/renderer/src/components/NoteEditor.tsx` - Debounced textarea pattern
  - `/src/renderer/src/components/PresetBrowser.tsx` - Tag filtering, search UI, accordion pattern
  - `/package.json` - Confirmed dependencies (better-sqlite3, Radix UI, shadcn/ui components)

### Secondary (MEDIUM confidence)
- [Full-Text Search in SQLite: A Practical Guide - Medium](https://medium.com/@johnidouglasmarangon/full-text-search-in-sqlite-a-practical-guide-80a69c3f42a4) - FTS5 best practices (July 2025)
- [shadcn/ui Textarea Component](https://ui.shadcn.com/docs/components/textarea) - Component patterns, accessibility
- [Material UI Textarea Autosize](https://mui.com/material-ui/react-textarea-autosize/) - Autosize patterns (alternative reference)
- [Electron app.getPath() Documentation](https://www.electronjs.org/docs/latest/api/app) - Path management for preset locations

### Tertiary (LOW confidence)
- [5 Best Markdown Editors for React - Strapi](https://strapi.io/blog/top-5-markdown-editors-for-react) - Editor comparison (if markdown needed later)
- [React Search Filter Patterns - DEV Community](https://dev.to/alais29dev/building-a-real-time-search-filter-in-react-a-step-by-step-guide-3lmm) - UI patterns for search (2025)
- General web search results on knowledge base UI patterns - Contextual guidance, not authoritative

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - better-sqlite3 already in use, FTS5 is native SQLite, react-textarea-autosize is industry-standard
- Architecture: HIGH - Patterns verified against official SQLite FTS5 docs, existing codebase patterns match recommendations
- Pitfalls: HIGH - FTS5 trigger synchronization is documented gotcha, other pitfalls from common SQLite/React patterns

**Research date:** 2026-01-19
**Valid until:** 60 days (SQLite FTS5 is stable, React patterns mature, low churn in this domain)
