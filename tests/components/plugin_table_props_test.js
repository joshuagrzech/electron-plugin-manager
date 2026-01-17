const fs = require('fs');
const path = require('path');

const TABLE_PATH = path.resolve(__dirname, '../../src/renderer/src/components/PluginTable.tsx');

function testTableProps() {
  console.log('TEST: PluginTable Props');
  
  try {
    const content = fs.readFileSync(TABLE_PATH, 'utf8');
    
    // Check if it imports the Plugin interface (or defines props using it)
    if (!content.includes('interface PluginTableProps') && !content.includes('plugins: Plugin[]')) {
      // It might be implicit, but for this task we want explicit strong typing
      throw new Error('PluginTable does not appear to accept a plugins prop');
    }
    
    console.log('PASS: PluginTable has props definition');
    process.exit(0);
  } catch (error) {
    console.error(`FAIL: ${error.message}`);
    process.exit(1);
  }
}

testTableProps();
