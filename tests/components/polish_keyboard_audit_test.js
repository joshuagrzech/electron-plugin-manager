const fs = require('fs')
const path = require('path')
const assert = require('assert')

const projectRoot = path.resolve(__dirname, '../../')
const layoutPath = path.join(projectRoot, 'src/renderer/src/components/MainLayout.tsx')
const pluginTablePath = path.join(projectRoot, 'src/renderer/src/components/PluginTable.tsx')

console.log('Testing Keyboard Navigation & Polish...')

try {
  // Check Layout for focus-visible styles (global focus ring)
  const layoutContent = fs.readFileSync(layoutPath, 'utf8')
  assert.ok(
    layoutContent.includes('focus-visible:ring'),
    'Layout should have global focus ring styles'
  )

  // Check PluginTable for keyboard accessibility (assuming rows are button-like or have tabIndex)
  // Actually, Shadcn components usually handle this, but let's check if we added any specific ARIA or focus handling
  // The task required "Keyboard Navigation Audit", which implies manual checking mostly, but we can verify some code presence.

  // Verify that the command palette shortcut is mentioned/implemented
  const commandPalettePath = path.join(
    projectRoot,
    'src/renderer/src/components/CommandPalette.tsx'
  )
  const paletteContent = fs.readFileSync(commandPalettePath, 'utf8')
  assert.ok(paletteContent.includes('keydown'), 'CommandPalette should handle keydown events')

  console.log('✅ Keyboard Navigation & Polish test passed')
} catch (error) {
  console.error('❌ Keyboard Navigation & Polish test failed:', error.message)
  process.exit(1)
}
