const fs = require('fs');
const path = require('path');

const COMPONENT_PATH = path.resolve(__dirname, '../../src/renderer/src/components/DetailDrawer.tsx');

function testDetailDrawer() {
  console.log('TEST: DetailDrawer Component Structure');

  try {
    if (!fs.existsSync(COMPONENT_PATH)) {
      throw new Error('DetailDrawer.tsx not found');
    }

    const content = fs.readFileSync(COMPONENT_PATH, 'utf8');

    // 1. Check Export
    if (!content.match(/export (const|function) DetailDrawer/)) {
      throw new Error('DetailDrawer not exported');
    }

    // 2. Check Props Interface
    if (!content.includes('interface DetailDrawerProps')) {
      throw new Error('Props interface missing');
    }
    if (!content.includes('isOpen: boolean')) {
      throw new Error('isOpen prop missing');
    }
    if (!content.includes('onClose: () => void')) {
      throw new Error('onClose prop missing');
    }

    // 3. Check Tailwind Classes for Drawer behavior
    // Expect fixed positioning, right aligned, h-full, width, transition, transform
    const expectedClasses = [
      'fixed',
      'right-0',
      'top-0',
      'h-full',
      'transition-transform',
      'z-50', // High z-index
      'bg-gray-900', // Dark theme
    ];

    const missingClasses = expectedClasses.filter(c => !content.includes(c));
    if (missingClasses.length > 0) {
      throw new Error(`Missing expected Tailwind classes: ${missingClasses.join(', ')}`);
    }

    // 4. Check Translation Logic (Translate X based on isOpen)
    if (!content.includes('translate-x-0') || !content.includes('translate-x-full')) {
      throw new Error('Missing translate-x toggle classes for open/close state');
    }

    console.log('PASS: DetailDrawer structure and style requirements met.');
    process.exit(0);

  } catch (error) {
    console.error(`FAIL: ${error.message}`);
    process.exit(1);
  }
}

testDetailDrawer();
