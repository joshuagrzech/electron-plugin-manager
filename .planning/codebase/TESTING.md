# Testing Patterns

**Analysis Date:** 2026-01-18

## Test Framework

**Runner:**
- Node.js built-in test runner (`node:test`) for unit tests
- Custom JavaScript integration tests run via Electron
- No dedicated test framework like Jest or Vitest configured

**Assertion Library:**
- Node.js built-in `assert` module
- Methods used: `assert.strictEqual()`, `assert.ok()`, `assert.match()`, `assert.fail()`

**Run Commands:**
```bash
npm test                  # Run all tests (chain of individual test scripts)
node tests/[file].js      # Run specific JavaScript integration test
npx electron tests/[file].js  # Run Electron-context test
```

## Test File Organization

**Location:**
- Separate test directory: `tests/` (not co-located with source)
- Subdirectories mirror source structure: `tests/main/services/`, `tests/db/`, `tests/components/`

**Naming:**
- Unit tests: `*.test.ts` (e.g., `YabridgeService.test.ts`, `preset_parser_test.ts`)
- Integration tests: descriptive names with `_test.js` suffix (e.g., `schema_prototype_test.js`, `ipc_registration_test.js`)

**Structure:**
```
tests/
├── main/
│   └── services/
│       └── YabridgeService.test.ts
├── services/
│   └── preset_parser_test.ts
├── db/
│   ├── schema_prototype_test.js
│   ├── crud_prototype_test.js
│   └── [other db tests]
├── components/
│   ├── ui_structure_test.js
│   ├── plugin_table_props_test.js
│   └── [other component tests]
└── scanner/
    ├── scanner_prototype_test.js
    └── scan_to_db_test.js
```

## Test Structure

**Suite Organization:**
```typescript
import { describe, it, beforeEach, afterEach } from 'node:test'
import assert from 'node:assert'

describe('YabridgeService', () => {
  let yabridgeService
  let execStub

  beforeEach(() => {
    yabridgeService = new YabridgeService()
    execStub = sinon.stub(child_process, 'exec')
  })

  afterEach(() => {
    sinon.restore()
  })

  describe('checkInstallation', () => {
    it('should return true if yabridgectl is installed', async () => {
      execStub.yields(null, 'yabridgectl 3.8.1', '')
      const isInstalled = await yabridgeService.checkInstallation()
      assert.strictEqual(isInstalled, true)
    })
  })
})
```

**Patterns:**
- Nested `describe()` blocks for grouping related tests
- `beforeEach()` for test setup and mock initialization
- `afterEach()` for cleanup (especially `sinon.restore()`)
- `it()` test names describe expected behavior: "should [action] when [condition]"

## Mocking

**Framework:** Sinon (v21.0.1)

**Patterns:**
```typescript
import sinon from 'sinon'
import child_process from 'node:child_process'

// Stub external dependencies
const execStub = sinon.stub(child_process, 'exec')

// Configure stub behavior
execStub.yields(null, 'output', '')  // Success case
execStub.yields(new Error('Failed'), '', 'Error')  // Error case

// Conditional stubs
execStub.withArgs('command1').yields(null, 'output1', '')
execStub.withArgs('command2').yields(null, 'output2', '')

// Verify calls
assert.ok(execStub.calledWith("yabridgectl add '/path'"))

// Cleanup
sinon.restore()
```

**What to Mock:**
- External processes: `child_process.exec` for command execution
- File system operations (in some tests)
- IPC calls (window.api.* not mocked in current tests)
- Database for integration tests: in-memory SQLite (`:memory:`)

**What NOT to Mock:**
- Database layer - tests use real better-sqlite3 with in-memory DB
- Internal class methods - test public API only
- Type definitions and interfaces

## Fixtures and Factories

**Test Data:**
```typescript
// Inline test data
const mockVersionOutput = 'yabridgectl 5.1.1'
const mockStatusOutput = `
yabridge path: <auto>
VST2 location: '/home/jpointer/.vst/yabridge'

/home/user/.wine/drive_c/Program Files/VSTPlugins/
/home/user/.vst3/
`

// JSON fixtures
const jsonContent = JSON.stringify({
  author: 'Test Author',
  category: 'Lead',
  notes: 'Test Notes'
})

// Temporary files
const filePath = path.join(__dirname, 'test.json')
fs.writeFileSync(filePath, jsonContent)
try {
  // Test logic
} finally {
  fs.unlinkSync(filePath)
}
```

**Location:**
- No dedicated fixtures directory
- Test data defined inline within test files
- Temporary files created in test directory and cleaned up

## Coverage

**Requirements:** No coverage targets enforced

**View Coverage:**
- No coverage tooling configured
- Manual verification via test execution only

## Test Types

**Unit Tests:**
- Scope: Individual service methods and functions
- Location: `tests/main/services/YabridgeService.test.ts`, `tests/services/preset_parser_test.ts`
- Approach: Mock external dependencies (child_process, fs), test logic in isolation
- Example: Testing `YabridgeService.checkInstallation()` with stubbed exec

**Integration Tests:**
- Scope: End-to-end flows through multiple layers
- Location: `tests/db/*.js`, `tests/scanner/*.js`, `tests/components/*.js`
- Approach: Real database (in-memory), real file system, real IPC registration
- Run via: `npx electron tests/[file].js` for Electron context
- Example: `schema_prototype_test.js` creates real SQLite table and verifies schema

**E2E Tests:**
- Not implemented
- No Playwright, Puppeteer, or similar E2E framework

## Common Patterns

**Async Testing:**
```typescript
it('should parse JSON presets correctly', async () => {
  const metadata = await parser.parse(filePath)
  assert.strictEqual(metadata.name, 'test')
  assert.strictEqual(metadata.author, 'Test Author')
})
```

**Error Testing:**
```typescript
it('should handle errors when fetching status', async () => {
  execStub.withArgs('yabridgectl --version').yields(new Error('Process failed'), '', 'Error')

  try {
    await yabridgeService.getStatus()
    assert.fail('Should have thrown an error')
  } catch (error) {
    assert.ok(error)
  }
})
```

**Input Validation Testing:**
```typescript
it('should reject invalid paths', async () => {
  try {
    await yabridgeService.addPath('/home/user/vst; rm -rf /')
    assert.fail('Should have rejected unsafe path')
  } catch (error) {
    assert.match(error.message, /Invalid path/)
  }
})
```

**Database Testing:**
```javascript
// Integration test pattern - create real DB
const TEST_DB_PATH = ':memory:'
const db = new Database(TEST_DB_PATH)

const createTableSql = `
  CREATE TABLE IF NOT EXISTS plugins (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    path TEXT UNIQUE NOT NULL
  );
`
db.exec(createTableSql)

// Verify schema
const tableInfo = db.prepare('PRAGMA table_info(plugins)').all()
assert.strictEqual(tableInfo.length > 0, true)

// Cleanup
db.close()
```

**File System Testing:**
```typescript
// Create temporary file
const filePath = path.join(__dirname, 'test.json')
fs.writeFileSync(filePath, jsonContent)

try {
  const metadata = await parser.parse(filePath)
  // Assertions
} finally {
  fs.unlinkSync(filePath)  // Always cleanup
}
```

## Test Execution Model

**Sequential Execution:**
- Tests run sequentially via npm script
- Each test file is a separate process: `node tests/file1.js && node tests/file2.js`
- Electron tests require Electron context: `npx electron tests/file.js`

**Pass/Fail Pattern:**
```javascript
try {
  // Test logic
  console.log('PASS: Test description')
  process.exit(0)
} catch (error) {
  console.error(`FAIL: ${error.message}`)
  process.exit(1)
}
```

**No Watch Mode:**
- Tests run on-demand via `npm test`
- No file watcher or continuous testing

---

*Testing analysis: 2026-01-18*
