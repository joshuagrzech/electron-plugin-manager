const fs = require('fs')
const path = require('path')
const assert = require('assert')

const projectRoot = path.resolve(__dirname, '../../')
const commandPalettePath = path.join(projectRoot, 'src/renderer/src/components/CommandPalette.tsx')
const layoutPath = path.join(projectRoot, 'src/renderer/src/components/MainLayout.tsx')

console.log('Testing Command Palette Implementation...')

try {
  // 1. Verify CommandPalette Implementation
  assert.ok(fs.existsSync(commandPalettePath), 'CommandPalette.tsx should exist')
  const paletteContent = fs.readFileSync(commandPalettePath, 'utf8')

  // Should handle navigation
  assert.ok(
    paletteContent.includes('usePluginStore'),
    'CommandPalette should use plugin store for navigation'
  )
  assert.ok(
    paletteContent.includes('setCurrentView'),
    'CommandPalette should be able to change views'
  )

  // 2. Verify Integration in Layout
  assert.ok(fs.existsSync(layoutPath), 'MainLayout.tsx should exist')
  const layoutContent = fs.readFileSync(layoutPath, 'utf8')

  assert.ok(layoutContent.includes('CommandPalette'), 'Layout should render CommandPalette')

  console.log('✅ Command Palette implementation test passed')
} catch (error) {
  console.error('❌ Command Palette implementation test failed:', error.message)
  process.exit(1)
}
