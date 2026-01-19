const fs = require('fs')
const path = require('path')
const assert = require('assert')

const SIDEBAR_PATH = path.resolve(__dirname, '../../src/renderer/src/components/Sidebar.tsx')

describe('Sidebar Platform Guarding', () => {
  it('should contain isLinux logic', () => {
    const content = fs.readFileSync(SIDEBAR_PATH, 'utf8')
    assert.ok(
      content.includes("window.api.platform === 'linux'"),
      'Should check for linux platform'
    )
    assert.ok(content.includes('{isLinux &&'), 'Should conditionally render settings')
  })
})
