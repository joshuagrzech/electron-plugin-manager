const fs = require('fs')
const path = require('path')
const assert = require('assert')

const projectRoot = path.resolve(__dirname, '../../')
const layoutPath = path.join(projectRoot, 'src/renderer/src/components/MainLayout.tsx')
const sidebarPath = path.join(projectRoot, 'src/renderer/src/components/Sidebar.tsx')

console.log('Testing Animations (Red Phase)...')

try {
  const layoutContent = fs.readFileSync(layoutPath, 'utf8')
  assert.ok(layoutContent.includes('AnimatePresence'), 'MainLayout should use AnimatePresence')
  assert.ok(
    layoutContent.includes('motion.div'),
    'MainLayout should use motion.div for transitions'
  )

  const sidebarContent = fs.readFileSync(sidebarPath, 'utf8')
  assert.ok(
    sidebarContent.includes('layoutId="active-mode-pill"'),
    'Sidebar should use layoutId for active mode pill'
  )
  assert.ok(
    sidebarContent.includes('layoutId="active-dot"'),
    'Sidebar should use layoutId for active dot'
  )

  console.log('✅ Animations test passed')
} catch (error) {
  console.error('❌ Animations test failed:', error.message)
  process.exit(1)
}
