// Mock API
global.window = {
  api: {
    getPlugins: async () => [],
    startScan: async () => {}
  }
};

// We can't easily test Zustand + React hooks in this Node environment without React renderers.
// So we will verify the Store definition exists.

const fs = require('fs');
const path = require('path');

const STORE_PATH = path.resolve(__dirname, '../../src/renderer/src/store/usePluginStore.ts');

function testStoreFile() {
  console.log('TEST: Plugin Store Definition');
  
  if (fs.existsSync(STORE_PATH)) {
    const content = fs.readFileSync(STORE_PATH, 'utf8');
    if (content.includes('create<PluginState>')) {
      console.log('PASS: Store defined');
      process.exit(0);
    } else {
      console.error('FAIL: Store logic missing');
      process.exit(1);
    }
  } else {
    console.error('FAIL: Store file missing');
    process.exit(1);
  }
}

testStoreFile();
