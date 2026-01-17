const assert = require('assert');

// Mock PluginScanner
class MockScanner {
  async scan(dirs) {
    return [
      '/vst/synth.dll',
      '/vst/effect.vst3'
    ];
  }
}

// Mock DatabaseManager
class MockDatabaseManager {
  constructor() {
    this.plugins = [];
  }
  
  upsertPlugin(plugin) {
    this.plugins.push(plugin);
  }
}

// Logic to process scan results
async function processScanResults(scanner, dbManager, directories) {
  const files = await scanner.scan(directories);
  
  for (const file of files) {
    const ext = file.split('.').pop().toUpperCase();
    const name = file.split('/').pop().split('.')[0];
    
    // Rudimentary ID generation for test
    const id = `uuid-${name}`; 
    
    const plugin = {
      id,
      name,
      path: file,
      format: ext === 'DLL' ? 'VST2' : ext,
      manufacturer: 'Unknown',
      version: '1.0.0'
    };
    
    dbManager.upsertPlugin(plugin);
  }
}

async function testScanToDb() {
  console.log('TEST: Scan to Database Pipeline');
  
  try {
    const scanner = new MockScanner();
    const dbManager = new MockDatabaseManager();
    
    await processScanResults(scanner, dbManager, ['/vst']);
    
    if (dbManager.plugins.length !== 2) {
      throw new Error(`Expected 2 plugins, got ${dbManager.plugins.length}`);
    }
    
    const synth = dbManager.plugins.find(p => p.name === 'synth');
    if (!synth || synth.format !== 'VST2') {
      throw new Error('Synth plugin not processed correctly');
    }
    
    console.log('PASS: Scan results processed and saved to DB');
    process.exit(0);
    
  } catch (error) {
    console.error(`FAIL: ${error.message}`);
    process.exit(1);
  }
}

testScanToDb();
