const fs = require('fs')
const path = require('path')
const assert = require('assert')

const projectRoot = path.resolve(__dirname, '../../')
const componentPath = path.join(projectRoot, 'src/renderer/src/components/StatusCard.tsx')

console.log('Testing StatusCard Component (Red Phase)...')

try {
  assert.ok(fs.existsSync(componentPath), 'StatusCard.tsx should exist')

  const content = fs.readFileSync(componentPath, 'utf8')

  // 1. Verify Props
  assert.ok(content.includes('interface StatusCardProps'), 'Should define props interface')
  assert.ok(content.includes('icon:'), 'Should take an icon prop')
  assert.ok(content.includes('metric:'), 'Should take a metric prop')
  assert.ok(content.includes('label:'), 'Should take a label prop')

  // 2. Verify Visuals (PRD Alignment)
  assert.ok(content.includes('bg-slate-900'), 'Should use dark card background')
  assert.ok(content.includes('border-slate-800'), 'Should use subtle border')

  console.log('✅ StatusCard test passed')
} catch (error) {
  console.error('❌ StatusCard test failed:', error.message)
  process.exit(1)
}
