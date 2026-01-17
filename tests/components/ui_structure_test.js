const fs = require('fs');
const path = require('path');

const COMPONENTS_DIR = path.resolve(__dirname, '../../src/renderer/src/components');

function testUIStructure() {
  console.log('TEST: UI Component Structure');

  try {
    const sidebarPath = path.join(COMPONENTS_DIR, 'Sidebar.tsx');
    const layoutPath = path.join(COMPONENTS_DIR, 'Layout.tsx');

    if (!fs.existsSync(sidebarPath)) {
      throw new Error('Sidebar.tsx not found');
    }

    if (!fs.existsSync(layoutPath)) {
      throw new Error('Layout.tsx not found');
    }

    const sidebarContent = fs.readFileSync(sidebarPath, 'utf8');
    if (!sidebarContent.includes('export function Sidebar')) {
      throw new Error('Sidebar component not exported correctly');
    }

    console.log('PASS: UI structure verification passed');
    process.exit(0);

  } catch (error) {
    console.error(`FAIL: ${error.message}`);
    process.exit(1);
  }
}

testUIStructure();
