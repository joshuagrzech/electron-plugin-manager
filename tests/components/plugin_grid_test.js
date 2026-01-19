const fs = require('fs')
const path = require('path')
const assert = require('assert')

const projectRoot = path.resolve(__dirname, '../../')
const componentPath = path.join(projectRoot, 'src/renderer/src/components/PluginGrid.tsx')

console.log('Testing PluginGrid Component (Red Phase)...')

try {
  assert.ok(fs.existsSync(componentPath), 'PluginGrid.tsx should exist')

  const content = fs.readFileSync(componentPath, 'utf8')

  // 1. Verify Virtualization
  assert.ok(content.includes('useVirtualizer'), 'Should use useVirtualizer')
  assert.ok(
    content.includes('@tanstack/react-virtual'),
    'Should import from @tanstack/react-virtual'
  )

  // 2. Verify PluginCard Integration
  assert.ok(content.includes('<PluginCard'), 'Should render PluginCard')
  assert.ok(
    content.includes('plugins.map') || content.includes('virtualRow'),
    'Should map over virtual rows'
  )

  console.log('✅ PluginGrid test passed')
} catch (error) {
  console.error('❌ PluginGrid test failed:', error.message)
  process.exit(1)
}
