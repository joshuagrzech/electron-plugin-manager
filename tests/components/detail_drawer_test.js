const fs = require('fs')
const path = require('path')

const COMPONENT_PATH = path.resolve(__dirname, '../../src/renderer/src/components/DetailDrawer.tsx')

function testDetailDrawer() {
  console.log('TEST: DetailDrawer Component Structure')

  try {
    if (!fs.existsSync(COMPONENT_PATH)) {
      throw new Error('DetailDrawer.tsx not found')
    }

    const content = fs.readFileSync(COMPONENT_PATH, 'utf8')

    // 1. Check Export
    if (!content.match(/export (const|function) DetailDrawer/)) {
      throw new Error('DetailDrawer not exported')
    }

    // 2. Check Props Interface
    if (!content.includes('interface DetailDrawerProps')) {
      throw new Error('Props interface missing')
    }
    if (!content.includes('isOpen: boolean')) {
      throw new Error('isOpen prop missing')
    }
    if (!content.includes('onClose: () => void')) {
      throw new Error('onClose prop missing')
    }

    // 3. Check Tailwind Classes for Drawer behavior
    // Expect fixed positioning, right aligned, h-full, width, transition, transform
    // Note: Transitions now handled by Framer Motion (initial, animate, exit)
    const expectedClasses = [
      'fixed',
      'right-0',
      'top-0',
      'h-full',
      'z-50', // High z-index
      'bg-card' // Theme-aware background
    ]

    const missingClasses = expectedClasses.filter((c) => !content.includes(c))
    if (missingClasses.length > 0) {
      throw new Error(`Missing expected Tailwind classes: ${missingClasses.join(', ')}`)
    }

    // 4. Check Motion Logic
    if (!content.includes('initial={{ x: \'100%\'') || !content.includes('animate={{ x: 0')) {
      throw new Error('Missing Framer Motion animation props for drawer')
    }

    console.log('PASS: DetailDrawer structure and style requirements met.')
    process.exit(0)
  } catch (error) {
    console.error(`FAIL: ${error.message}`)
    process.exit(1)
  }
}

testDetailDrawer()
