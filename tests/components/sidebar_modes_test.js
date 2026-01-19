const fs = require('fs')
const path = require('path')
const assert = require('assert')

const projectRoot = path.resolve(__dirname, '../../')
const sidebarPath = path.join(projectRoot, 'src/renderer/src/components/Sidebar.tsx')

console.log('Testing Sidebar Modes (Red Phase)...')

try {
  const content = fs.readFileSync(sidebarPath, 'utf8')

  // Verify Mode Switcher buttons
  assert.ok(content.includes('Find a Sound'), 'Sidebar should have "Find a Sound" mode button')
  assert.ok(content.includes('Maintenance'), 'Sidebar should have "Maintenance" mode button')

  // Verify useAppStore usage
  assert.ok(content.includes('useAppStore'), 'Sidebar should use useAppStore for mode management')

  // Verify onClick handlers for modes
  assert.ok(
    content.includes('setActiveMode(mode.id)'),
    'Sidebar should call setActiveMode on mode button click'
  )

  // Verify sub-navigation handlers
  assert.ok(
    content.includes("setCurrentView('plugins')"),
    'Sidebar should allow switching back to plugins view'
  )
  assert.ok(
    content.includes("setCurrentView('presets')"),
    'Sidebar should allow switching back to presets view'
  )

  console.log('✅ Sidebar modes test passed')
} catch (error) {
  console.error('❌ Sidebar modes test failed:', error.message)
  process.exit(1)
}
