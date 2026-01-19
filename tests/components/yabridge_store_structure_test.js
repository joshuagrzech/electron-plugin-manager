const fs = require('fs')
const path = require('path')
const assert = require('assert')

const STORE_PATH = path.resolve(__dirname, '../../src/renderer/src/store/useYabridgeStore.ts')

describe('Yabridge Store Structure', () => {
  it('should exist', () => {
    assert.ok(fs.existsSync(STORE_PATH), 'Store file should exist')
  })

  it('should define state and actions', () => {
    const content = fs.readFileSync(STORE_PATH, 'utf8')
    assert.ok(content.includes('installed: boolean'), 'Should have installed state')
    assert.ok(content.includes('paths: string[]'), 'Should have paths state')
    assert.ok(
      content.includes('checkInstallation: () => Promise<void>'),
      'Should have checkInstallation action'
    )
    assert.ok(content.includes('sync: () => Promise<void>'), 'Should have sync action')
  })
})
