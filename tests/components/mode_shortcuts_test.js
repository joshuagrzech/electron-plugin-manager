const fs = require('fs')
const path = require('path')
const assert = require('assert')

const projectRoot = path.resolve(__dirname, '../../')
const shortcutsHookPath = path.join(projectRoot, 'src/renderer/src/hooks/useKeyboardShortcuts.ts')

console.log('Testing Mode Shortcuts (Red Phase)...')

try {
  assert.ok(fs.existsSync(shortcutsHookPath), 'useKeyboardShortcuts.ts should exist')

  const content = fs.readFileSync(shortcutsHookPath, 'utf8')

  // Verify keyboard listeners
  assert.ok(content.includes("'1'") || content.includes('"1"'), 'Should listen for "1" key')
  assert.ok(content.includes("'2'") || content.includes('"2"'), 'Should listen for "2" key')
  assert.ok(content.includes('setActiveMode'), 'Should call setActiveMode on shortcut')

  console.log('✅ Mode shortcuts test passed')
} catch (error) {
  console.error('❌ Mode shortcuts test failed:', error.message)
  process.exit(1)
}
