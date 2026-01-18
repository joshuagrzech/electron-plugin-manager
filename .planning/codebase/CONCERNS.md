# Codebase Concerns

**Analysis Date:** 2026-01-18

## Tech Debt

**Pervasive @ts-ignore usage in renderer stores:**
- Issue: 30+ `@ts-ignore` directives suppress TypeScript checks for `window.api` calls throughout the codebase
- Files: `src/renderer/src/store/usePluginStore.ts`, `src/renderer/src/store/usePresetStore.ts`, `src/renderer/src/App.tsx`, `src/renderer/src/components/PresetList.tsx`
- Impact: Type safety is bypassed for all IPC communication; refactoring mistakes won't be caught at compile time
- Fix approach: Define proper TypeScript types for `window.api` in `src/preload/index.d.ts` and remove all @ts-ignore comments

**Excessive use of `any` type in database layer:**
- Issue: Database query results typed as `any[]` throughout DatabaseManager
- Files: `src/main/db/DatabaseManager.ts` (lines 36, 75, 84, 127, 137, 175, 216, 246, 296, 435, 480, 485, 497, 525)
- Impact: No compile-time validation of database row shapes; runtime errors possible on schema changes
- Fix approach: Define row types for each table and use typed query results

**Preload API uses `any` for all complex types:**
- Issue: All IPC handlers in preload use `any` for parameters and return types
- Files: `src/preload/index.ts` (lines 7, 10, 12, 19-23, 38)
- Impact: No contract enforcement between main and renderer processes
- Fix approach: Import shared types and apply them to all API methods

**Hardcoded plugin detection logic:**
- Issue: Bridge detection relies on naive string matching (`yabridge` or `.wine` in path)
- Files: `src/main/services/LibraryService.ts` (line 34)
- Impact: False positives/negatives for bridged plugin detection
- Fix approach: Query yabridge status to determine actual bridged plugins

**Static version and manufacturer defaults:**
- Issue: All scanned plugins get hardcoded `version: '1.0.0'` and `manufacturer: 'Unknown'`
- Files: `src/main/services/LibraryService.ts` (lines 41-42)
- Impact: No actual metadata extraction; users must manually correct all plugin info
- Fix approach: Implement metadata extraction from plugin binary headers or .vst3 info.xml

**Missing IPC handler for `presets:scan`:**
- Issue: Preload defines `scanPresets` API but no corresponding IPC handler exists in main
- Files: `src/preload/index.ts` (line 28), `src/main/index.ts`
- Impact: Calling `scanPresets(pluginId, directories)` will fail at runtime
- Fix approach: Add missing handler in `src/main/index.ts`

**Missing IPC handler for `presets:move`:**
- Issue: Preload defines `movePreset` API but no corresponding IPC handler exists
- Files: `src/preload/index.ts` (line 31), `src/main/index.ts`
- Impact: Move preset functionality broken at runtime
- Fix approach: Add missing handler in `src/main/index.ts`

**Dead code: parseStatus method:**
- Issue: `YabridgeService.parseStatus()` is defined but never used
- Files: `src/main/services/YabridgeService.ts` (lines 97-125)
- Impact: Code bloat and confusion about which parser to use
- Fix approach: Remove dead method or consolidate with `parsePaths`

## Known Bugs

**Preset folder path regex doesn't handle backslash:**
- Symptoms: Folder hierarchy parsing fails on Windows-style paths
- Files: `src/renderer/src/components/PresetList.tsx` (line 32)
- Trigger: Presets with backslashes in `folder_path` field
- Workaround: None; affects Windows paths stored from Wine plugins

**Duplicate preset creation race condition:**
- Symptoms: `presets:duplicate` can create orphaned presets if association fails
- Files: `src/main/index.ts` (lines 119-137)
- Trigger: Rapid duplicate operations or DB write failures
- Workaround: None currently

## Security Considerations

**Shell command injection partially mitigated:**
- Risk: YabridgeService executes shell commands with user-provided paths
- Files: `src/main/services/YabridgeService.ts` (lines 52-66)
- Current mitigation: Basic validation blocks `;`, `&`, `|`, backtick, `$`; single quotes escaped
- Recommendations: Use `execFile` instead of `exec` to avoid shell interpretation entirely

**Electron sandbox disabled:**
- Risk: Preload script runs with full Node.js access
- Files: `src/main/index.ts` (line 33: `sandbox: false`)
- Current mitigation: Context isolation is enabled
- Recommendations: Evaluate if sandbox can be re-enabled with proper IPC architecture

**No input validation on preset file writes:**
- Risk: `presets:create-manual` writes user-provided name directly to filesystem
- Files: `src/main/index.ts` (lines 162-184)
- Current mitigation: `existsSync` check prevents overwrites
- Recommendations: Sanitize preset names for filesystem-safe characters; validate path traversal

## Performance Bottlenecks

**N+1 queries in getAllPlugins:**
- Problem: For each plugin, two additional queries execute (tags and preset paths)
- Files: `src/main/db/DatabaseManager.ts` (lines 214-241)
- Cause: Individual tag and path queries inside loop iteration
- Improvement path: Use JOINs or batch queries to fetch all data in 2-3 total queries

**N+1 queries in getAllPresets:**
- Problem: For each preset, additional query fetches associated plugins
- Files: `src/main/db/DatabaseManager.ts` (lines 495-505)
- Cause: Loop calls `SELECT plugin_id FROM plugin_presets` per preset
- Improvement path: Single JOIN query or batched subquery

**Full table scan on every filter change:**
- Problem: Filtering recomputes on entire plugin array in memory
- Files: `src/renderer/src/App.tsx` (lines 55-75)
- Cause: `useMemo` recalculates on every filter/tag/category change
- Improvement path: Consider virtualized list for large libraries; server-side filtering for 1000+ plugins

**Preset scanning loads all file contents into memory:**
- Problem: PresetParser reads entire file content for every preset
- Files: `src/main/services/PresetParser.ts` (line 16), `src/main/db/DatabaseManager.ts` (line 398: stores `content`)
- Cause: Design stores raw preset content in database
- Improvement path: Store only metadata; lazy-load content on demand

## Fragile Areas

**Database migration chain:**
- Files: `src/main/db/DatabaseManager.ts` (lines 32-180)
- Why fragile: Migrations run sequentially (V2 calls V3, V3 calls V4, etc.); any failure breaks initialization
- Safe modification: Add new migrations at end; never modify existing migration code
- Test coverage: No automated migration tests

**Plugin-preset path validation:**
- Files: `src/renderer/src/store/usePluginStore.ts` (lines 159-175)
- Why fragile: Client-side validation for factory/user path conflicts; can diverge from server state
- Safe modification: Move validation to main process; add server-side checks
- Test coverage: No tests for path validation logic

**IPC handler registration:**
- Files: `src/main/index.ts` (lines 77-239)
- Why fragile: No verification that all preload API methods have corresponding handlers
- Safe modification: Add integration test that calls each preload API
- Test coverage: Partial; missing handlers for `presets:scan`, `presets:move`

## Scaling Limits

**SQLite single-writer contention:**
- Current capacity: Single concurrent writer
- Limit: Heavy concurrent operations (scan + updates) may cause `SQLITE_BUSY` errors
- Scaling path: Implement write queue or use `better-sqlite3` WAL mode

**In-memory preset tree construction:**
- Current capacity: ~5000 presets before noticeable UI lag
- Limit: `PresetList.tsx` builds full tree on every render
- Scaling path: Virtual scrolling; paginated tree loading

## Dependencies at Risk

**better-sqlite3 native module:**
- Risk: Requires rebuild on Node/Electron version changes; complex CI setup
- Impact: Build failures on version upgrades; architecture-specific binaries needed
- Migration plan: None readily available; core dependency

**No test framework in devDependencies:**
- Risk: Tests use `node:test` (built-in) but `sinon` is only mocking library
- Impact: Limited mocking capabilities; no coverage reporting configured
- Migration plan: Add vitest or jest for comprehensive testing infrastructure

## Missing Critical Features

**No error boundary in React:**
- Problem: Unhandled component errors crash entire application
- Blocks: Production stability; graceful error recovery

**No database backup/restore:**
- Problem: Database corruption or accidental deletion loses all user data
- Blocks: Safe upgrades; user data recovery

**No progress indication for long operations:**
- Problem: Preset scanning, plugin scanning show only spinner with no progress
- Blocks: User confidence during large library operations

## Test Coverage Gaps

**No renderer/component tests:**
- What's not tested: All React components (`App.tsx`, `PresetList.tsx`, `PresetBrowser.tsx`, etc.)
- Files: `src/renderer/src/components/*.tsx`
- Risk: UI regressions undetected; component state bugs
- Priority: High

**No store tests:**
- What's not tested: Zustand stores (`usePluginStore.ts`, `usePresetStore.ts`, `useYabridgeStore.ts`)
- Files: `src/renderer/src/store/*.ts`
- Risk: State management bugs; optimistic update failures
- Priority: High

**DatabaseManager untested:**
- What's not tested: All 500+ lines of database operations
- Files: `src/main/db/DatabaseManager.ts`
- Risk: Data corruption; migration failures; query bugs
- Priority: Critical

**Limited service tests:**
- What's not tested: `LibraryService`, `PluginScanner`, `PresetService`
- Files: `src/main/services/*.ts`
- Risk: Scanning failures; incorrect data persistence
- Priority: High

**Only 2 test files exist:**
- Current tests: `tests/main/services/YabridgeService.test.ts`, `tests/services/preset_parser_test.ts`
- Total service coverage: ~15% (2 of ~8 services)
- Risk: Most business logic untested
- Priority: Critical

---

*Concerns audit: 2026-01-18*
