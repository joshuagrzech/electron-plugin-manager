# Testing Patterns

**Analysis Date:** 2026-01-18

## Test Framework

**Runner:**
- Custom Node.js scripts (plain JavaScript)
- Node.js built-in `node:test` for TypeScript tests
- No Jest, Vitest, or Mocha
- Electron required for IPC/database tests

**Assertion Library:**
- Node.js built-in `assert` module
- Manual conditional checks with `throw new Error()`

**Run Commands:**
```bash
npm test              # Run all tests sequentially
node tests/file.js   # Run single test file
npx electron tests/db/schema_test.js  # Run Electron-dependent test
```

**Test Script (package.json):**
```bash
node tests/scaffolding_verification.js && \
node tests/check_core_deps.js && \
node tests/verify_tailwind_process.js && \
npx electron tests/db/schema_prototype_test.js && \
npx electron tests/db/crud_prototype_test.js && \
npx electron tests/ipc_registration_test.js && \
node tests/scanner/scanner_prototype_test.js && \
node tests/scanner/scan_to_db_test.js && \
node tests/components/ui_structure_test.js && \
node tests/components/plugin_table_props_test.js && \
node tests/components/store_verification_test.js
```

## Test File Organization

**Location:**
- Separate `tests/` directory at project root
- Mirrored subdirectories: `tests/db/`, `tests/components/`, `tests/scanner/`, `tests/services/`
- Not co-located with source files

**Naming:**
- snake_case with `_test.js` suffix
- Descriptive names: `crud_prototype_test.js`, `store_verification_test.js`

**Structure:**
```
tests/
├── db/
│   ├── schema_prototype_test.js
│   ├── crud_prototype_test.js
│   ├── crud_annotations_test.js
│   ├── schema_enrichment_test.js
│   ├── schema_bridged_test.js
│   └── preset_schema_test.js
├── components/
│   ├── ui_structure_test.js
│   ├── plugin_table_props_test.js
│   ├── store_verification_test.js
│   ├── detail_drawer_test.js
│   ├── annotation_components_test.js
│   ├── tagging_component_test.js
│   ├── yabridge_store_structure_test.js
│   ├── yabridge_settings_test.js
│   ├── sidebar_platform_test.js
│   └── preset_store_structure_test.js
├── scanner/
│   ├── scanner_prototype_test.js
│   └── scan_to_db_test.js
├── services/
│   └── preset_parser_test.ts
├── scaffolding_verification.js
├── check_core_deps.js
├── verify_tailwind_process.js
├── ipc_registration_test.js
├── tailwind_theme_test.js
├── ui_layout_verification_test.js
└── main_window_config_test.js
```

## Test Structure

**Suite Organization (JavaScript):**
```javascript
const fs = require('fs');
const path = require('path');
const assert = require('assert');

function testSomething() {
  console.log('TEST: Description of what is being tested');

  try {
    // Setup
    const testData = setupTestEnvironment();

    // Assertions
    if (!condition) {
      throw new Error('Expected condition to be true');
    }

    // Cleanup (if needed)
    cleanupTestEnvironment();

    console.log('PASS: Test description');
    process.exit(0);

  } catch (error) {
    console.error(`FAIL: ${error.message}`);
    process.exit(1);
  }
}

testSomething();
```

**Suite Organization (TypeScript with node:test):**
```typescript
import { describe, it } from 'node:test';
import assert from 'node:assert';

describe('ComponentName', () => {
  it('should do something', async () => {
    // Arrange
    const input = setupInput();

    // Act
    const result = await functionUnderTest(input);

    // Assert
    assert.strictEqual(result.property, expected);
  });
});
```

**Patterns:**
- Each file tests one logical unit
- Single `try/catch` wraps entire test
- `console.log('PASS:')` or `console.error('FAIL:')` for output
- `process.exit(0)` for success, `process.exit(1)` for failure

## Mocking

**Framework:** None; manual mocks

**Patterns:**
```javascript
// Mock global window.api
global.window = {
  api: {
    getPlugins: async () => [],
    startScan: async () => {}
  }
};

// Mock class
class MockDatabaseManager {
  getAllPlugins() {
    return [{ name: 'Mock Plugin' }];
  }
}
```

**What to Mock:**
- `window.api` for renderer store tests
- Database classes for IPC tests
- File system operations (create temp directories)

**What NOT to Mock:**
- Actual database operations (use `:memory:` SQLite instead)
- File existence checks for structure tests
- Real file content parsing

## Fixtures and Factories

**Test Data:**
```javascript
// Inline test data objects
const plugin1 = {
  id: 'uuid-1',
  name: 'Synth A',
  path: '/vst/SynthA.vst3',
  format: 'VST3',
  manufacturer: 'AudioCo',
  version: '1.0.0'
};

// Temporary file creation
const TEST_DIR = path.join(os.tmpdir(), 'epm-scanner-test');
fs.mkdirSync(TEST_DIR);
fs.writeFileSync(path.join(TEST_DIR, 'synth.dll'), 'fake content');
```

**Location:**
- Inline in test files
- No shared fixtures directory
- Temp directories created in `os.tmpdir()`

**Cleanup:**
```javascript
// Cleanup after test
fs.rmSync(TEST_DIR, { recursive: true, force: true });
```

## Coverage

**Requirements:** None enforced

**View Coverage:** Not configured

**Status:**
- No coverage tooling (nyc, c8, vitest coverage)
- No coverage thresholds
- No coverage reporting in CI

## Test Types

**Unit Tests:**
- Scope: Individual functions, classes, file existence
- Approach: Direct function calls, assertion on return values
- Files: Most tests in `tests/` directory

**Integration Tests:**
- Scope: Database operations with in-memory SQLite
- Approach: Real SQLite with `:memory:` connection
- Files: `tests/db/*.js`

**Component Structure Tests:**
- Scope: Verify file exists and contains expected exports/props
- Approach: Read file, check string contents
- Files: `tests/components/*.js`

**E2E Tests:**
- Framework: Not used
- Status: No Playwright, Cypress, or Spectron

## Common Patterns

**File Existence Testing:**
```javascript
const COMPONENT_PATH = path.resolve(__dirname, '../../src/renderer/src/components/Sidebar.tsx');

if (!fs.existsSync(COMPONENT_PATH)) {
  throw new Error('Sidebar.tsx not found');
}
```

**Content Pattern Matching:**
```javascript
const content = fs.readFileSync(STORE_PATH, 'utf8');
if (content.includes('create<PluginState>')) {
  console.log('PASS: Store defined');
} else {
  console.error('FAIL: Store logic missing');
  process.exit(1);
}
```

**Database Testing:**
```javascript
const Database = require('better-sqlite3');
const db = new Database(':memory:');

// Setup schema
db.exec(`CREATE TABLE IF NOT EXISTS plugins (...)`);

// Run operations
const stmt = db.prepare('SELECT * FROM plugins');
const results = stmt.all();

// Assert
if (results.length !== expected) {
  throw new Error(`Expected ${expected}, got ${results.length}`);
}

db.close();
```

**Async Testing (TypeScript):**
```typescript
it('should parse JSON presets correctly', async () => {
  const filePath = path.join(__dirname, 'test.json');
  fs.writeFileSync(filePath, jsonContent);

  try {
    const metadata = await parser.parse(filePath);
    assert.strictEqual(metadata.name, 'test');
  } finally {
    fs.unlinkSync(filePath);
  }
});
```

**Electron-Dependent Tests:**
```javascript
// Requires: npx electron tests/file.js
const { ipcMain } = require('electron');

function registerIpcHandlers(dbManager) {
  ipcMain.handle('db:get-plugins', async () => {
    return dbManager.getAllPlugins();
  });
}

// Test that registration does not throw
registerIpcHandlers(new MockDatabaseManager());
console.log('PASS: IPC registration function executed without error');
```

## Adding New Tests

**For a New Component:**
1. Create `tests/components/[component_name]_test.js`
2. Check file existence at expected path
3. Verify export pattern in file content
4. Verify required props in interface definition

**For a New Service:**
1. Create `tests/services/[service_name]_test.js` (or `.ts`)
2. If TypeScript, use `node:test` with `describe/it`
3. Create mock data and temp files as needed
4. Clean up resources in finally block

**For Database Changes:**
1. Create `tests/db/[feature]_test.js`
2. Use `:memory:` database
3. Manually create schema (mirror production code)
4. Test CRUD operations

**Add to npm test:**
- Update `package.json` scripts.test
- Append with `&&` for sequential execution
- Prefix with `npx electron` if Electron APIs needed

---

*Testing analysis: 2026-01-18*
