# Codebase Concerns

**Analysis Date:** 2026-01-18

## Tech Debt

**Database Migration Cascade:**
- Issue: Sequential migration methods (`migrateV2` through `migrateV9`) create a fragile chain where each migration calls the next
- Files: `src/main/db/DatabaseManager.ts` (lines 43-86, 202-209)
- Impact: Adding new migrations requires modifying existing code; difficult to track which version a database is on; no rollback capability
- Fix approach: Implement version tracking table and independent migration functions keyed by version number

**Dual Preset Path Storage:**
- Issue: Preset paths stored in both `plugins.factory_preset_path`/`plugins.user_preset_path` columns AND `plugin_preset_paths` table
- Files: `src/main/db/DatabaseManager.ts` (lines 217-228, 261-287)
- Impact: Data synchronization issues; queries check both locations creating confusion
- Fix approach: Migrate all path data to `plugin_preset_paths` table exclusively and deprecate old columns

**Manual File Operations Without Transaction Safety:**
- Issue: File system operations (copy, rename, write) in IPC handlers lack transaction coordination with database updates
- Files: `src/main/index.ts` (lines 121-138, 185-236)
- Impact: Database can get out of sync with filesystem if operations fail partway through
- Fix approach: Implement transaction coordinator that can rollback both filesystem and database changes

**Error Swallowing in Catch Blocks:**
- Issue: 34 catch blocks just log errors with `console.error` without propagating to user or recovering
- Files: `src/renderer/src/store/usePluginStore.ts` (12 occurrences), `src/renderer/src/store/usePresetStore.ts` (13 occurrences), `src/main/services/PluginScanner.ts` (line 46)
- Impact: Silent failures leave UI in stale state; users unaware operations failed
- Fix approach: Add toast notifications for errors and update UI state to reflect failure

**localStorage for Critical Path Configuration:**
- Issue: Scan paths stored in browser localStorage without backend persistence
- Files: `src/renderer/src/store/usePluginStore.ts` (lines 50, 67, 82, 88)
- Impact: Scan paths lost if localStorage cleared; not portable across machines; no backup
- Fix approach: Store scan paths in SQLite database with plugin/preset data

## Known Bugs

**Race Condition in Preset Scanning:**
- Symptoms: Multiple concurrent preset scans can create duplicate presets or miss deletions
- Files: `src/main/index.ts` (lines 140-163, 165-183)
- Trigger: Clicking "Scan All Presets" multiple times or scanning while individual plugin scan is running
- Workaround: Wait for scan completion before initiating another

**Filter State Persists After Mode Switch:**
- Symptoms: Tag and category filters from "Find Sound" mode remain applied when switching to other modes
- Files: `src/renderer/src/App.tsx` (lines 60-78), `src/renderer/src/store/usePluginStore.ts` (no reset on mode change)
- Trigger: Apply filters in Find Sound mode, switch to Maintenance mode, return to Find Sound
- Workaround: Manually clear filters through sidebar

**File Extension Detection Case Sensitivity:**
- Symptoms: Preset files with uppercase extensions (.JSON, .XML) may be missed during scan
- Files: `src/main/services/PresetParser.ts` (lines 15, 22-26)
- Trigger: Scanning directories containing preset files with uppercase extensions
- Workaround: Ensure preset files use lowercase extensions

## Security Considerations

**Arbitrary File System Access:**
- Risk: Renderer process can trigger read/write operations on any path user selects through dialog
- Files: `src/main/index.ts` (lines 121-236), `src/preload/index.ts` (lines 11, 51-54)
- Current mitigation: Electron dialog restricts to user-selected paths only
- Recommendations: Add path validation to reject system directories; implement operation allowlist; sandbox file operations

**SQL Injection via String Concatenation:**
- Risk: Dynamic SQL construction in `updatePluginAnnotations` and `updatePresetAnnotations`
- Files: `src/main/db/DatabaseManager.ts` (lines 405, 562)
- Current mitigation: Input comes from trusted renderer, parameterized queries used
- Recommendations: Replace string concatenation with query builder; add input validation layer

**No Environment Validation:**
- Risk: Application runs without validating database integrity or required permissions
- Files: `src/main/db/DatabaseManager.ts` (constructor has no error handling for db creation)
- Current mitigation: None detected
- Recommendations: Add startup integrity checks; validate write permissions; handle corrupted database gracefully

## Performance Bottlenecks

**Synchronous Directory Recursion:**
- Problem: Plugin scanner recursively walks directories with `maxDepth=5` without parallelization
- Files: `src/main/services/PluginScanner.ts` (lines 25-51)
- Cause: Sequential async/await for each directory level
- Improvement path: Use parallel Promise.all for sibling directories; implement work queue with configurable concurrency

**N+1 Query Pattern in getAllPlugins:**
- Problem: Fetches tags and preset paths with separate queries for each plugin
- Files: `src/main/db/DatabaseManager.ts` (lines 245-287)
- Cause: Per-plugin queries in loop instead of JOIN
- Improvement path: Replace with single LEFT JOIN query for tags and preset paths; denormalize if read-heavy

**Full Preset Content Stored in Database:**
- Problem: Entire preset file content stored in `presets.content` TEXT column
- Files: `src/main/db/DatabaseManager.ts` (line 118), `src/main/services/PresetParser.ts` (line 16)
- Cause: Metadata extraction also stores full file content
- Improvement path: Store only extracted metadata; read file content on-demand when preset is loaded

**React Filtering in useMemo Without Indexing:**
- Problem: Frontend filters 1000s of plugins/presets by iterating full array on every render
- Files: `src/renderer/src/App.tsx` (lines 60-78), `src/renderer/src/components/PresetBrowser.tsx` (lines 53-60)
- Cause: JavaScript array filtering; no virtual scrolling for large lists
- Improvement path: Move filtering to SQLite queries with indexes; implement windowing for large result sets

## Fragile Areas

**Plugin Identity Based on File Path:**
- Files: `src/main/db/DatabaseManager.ts` (line 34: `path TEXT UNIQUE NOT NULL`)
- Why fragile: Plugin reinstalls or moves require manual database updates; no stable identity across file system changes
- Safe modification: Always use plugin `id` for relationships; add migration tool for path changes
- Test coverage: None for path change scenarios

**Manual Preset Association Logic:**
- Files: `src/renderer/src/components/PresetList.tsx` (lines 228-248), `src/main/index.ts` (lines 185-204)
- Why fragile: Complex logic to determine preset's "root path" from multiple possible locations
- Safe modification: Add comprehensive logging; validate all paths exist before operations
- Test coverage: No automated tests for move operations

**Yabridge Platform-Specific Code:**
- Files: `src/renderer/src/store/usePluginStore.ts` (lines 57-73), `src/main/services/YabridgeService.ts`
- Why fragile: Linux-only features mixed into cross-platform code with runtime checks
- Safe modification: Gate yabridge operations with platform checks; handle missing yabridge gracefully
- Test coverage: Manual testing on Linux only

**400+ Line React Components:**
- Files: `src/renderer/src/App.tsx` (418 lines), `src/renderer/src/components/PresetList.tsx` (341 lines)
- Why fragile: Multiple concerns mixed (data fetching, filtering, UI rendering); difficult to reason about state
- Safe modification: Extract smaller components; move data logic to hooks
- Test coverage: No component tests

## Scaling Limits

**Single SQLite Database File:**
- Current capacity: Handles thousands of plugins/presets on single machine
- Limit: SQLite locks on write; concurrent scans from multiple windows would block
- Scaling path: Implement WAL mode for better concurrency; consider separating read-only queries

**In-Memory Plugin List in Renderer:**
- Current capacity: Zustand stores entire plugin/preset arrays in browser memory
- Limit: 10,000+ plugins would consume significant memory; filtering becomes slow
- Scaling path: Implement pagination; lazy load plugin details on selection

**Filesystem Scanning Without Debouncing:**
- Current capacity: Scans complete in seconds for typical VST directories
- Limit: Large libraries (50GB+) or network drives cause UI freeze during scan
- Scaling path: Add progress reporting; chunk scans into smaller batches with yield points

## Dependencies at Risk

**better-sqlite3 Native Binding:**
- Risk: Requires compilation for each Electron version; breaks on Node.js updates
- Impact: Application fails to start if native module incompatible
- Migration plan: Consider sql.js (WASM-based) for portability or prepare rebuild pipeline

**electron-builder Windows Code Signing:**
- Risk: No code signing configured (package.json has no certificate config)
- Impact: Windows SmartScreen warnings deter users from installing
- Migration plan: Obtain code signing certificate; configure in electron-builder

**React 19 New APIs:**
- Risk: Using latest React version (19.2.1) which may have ecosystem compatibility issues
- Impact: Some UI libraries may not be compatible yet
- Migration plan: Monitor for React 19 issues; maintain option to downgrade to React 18

## Missing Critical Features

**No Database Backup/Export:**
- Problem: Users cannot backup their annotations, tags, and ratings
- Blocks: Migration to new machine; recovery from corruption
- Priority: High

**No Preset File Validation:**
- Problem: Parser reads any file as preset without validating format
- Blocks: Reliable preset detection; prevents false positives
- Priority: Medium

**No Undo/Redo for Destructive Operations:**
- Problem: File moves, preset deletions are permanent
- Blocks: User confidence in making bulk changes
- Priority: Medium

**No Multi-Window Support:**
- Problem: Opening second window creates separate database instances
- Blocks: Advanced workflows; comparing plugins across windows
- Priority: Low

## Test Coverage Gaps

**No Unit Tests for Database Layer:**
- What's not tested: All DatabaseManager methods, migration logic, transaction safety
- Files: `src/main/db/DatabaseManager.ts` (660 lines, 0 tests)
- Risk: Schema changes break application silently; data corruption undetected
- Priority: High

**No Integration Tests for IPC Handlers:**
- What's not tested: Main process IPC handler error cases, concurrent request handling
- Files: `src/main/index.ts` (lines 80-291)
- Risk: Renderer-main communication failures not caught until production
- Priority: High

**No Component Tests for Complex UI:**
- What's not tested: PresetList tree rendering, filter interactions, tag management
- Files: `src/renderer/src/components/PresetList.tsx`, `src/renderer/src/components/PresetBrowser.tsx`
- Risk: UI regressions during refactoring; accessibility issues
- Priority: Medium

**No E2E Tests for Core Workflows:**
- What's not tested: Scan plugins → annotate → filter → export workflow
- Files: All application code
- Risk: Breaking changes to core user journeys go unnoticed
- Priority: Medium

**Manual Test Scripts Instead of Automated:**
- What's not tested: package.json test script runs manual Node scripts, not unit tests
- Files: `package.json` (line 11: test script chains manual tests)
- Risk: Tests not run regularly; manual verification required
- Priority: High

---

*Concerns audit: 2026-01-18*
