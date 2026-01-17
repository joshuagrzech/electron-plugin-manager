const fs = require('fs');
const path = require('path');
const os = require('os');

// Mock Environment
const TEST_DIR = path.join(os.tmpdir(), 'epm-scanner-test');

function setupTestFiles() {
  if (fs.existsSync(TEST_DIR)) {
    fs.rmSync(TEST_DIR, { recursive: true, force: true });
  }
  fs.mkdirSync(TEST_DIR);
  fs.mkdirSync(path.join(TEST_DIR, 'vst2'));
  fs.mkdirSync(path.join(TEST_DIR, 'vst3'));
  fs.mkdirSync(path.join(TEST_DIR, 'nested/level1'), { recursive: true });
  
  // Valid Files
  fs.writeFileSync(path.join(TEST_DIR, 'vst2/synth.dll'), 'fake content');
  fs.writeFileSync(path.join(TEST_DIR, 'vst3/effect.vst3'), 'fake content');
  fs.writeFileSync(path.join(TEST_DIR, 'nested/level1/deep.vst'), 'fake content');
  
  // Invalid Files
  fs.writeFileSync(path.join(TEST_DIR, 'readme.txt'), 'text');
  fs.writeFileSync(path.join(TEST_DIR, 'image.png'), 'image');
}

// Simulated Scanner Logic (To be implemented in PluginScanner.ts)
async function scanDirectory(dir, extensions = ['.dll', '.vst', '.vst3', '.component']) {
  let results = [];
  const entries = await fs.promises.readdir(dir, { withFileTypes: true });
  
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const subResults = await scanDirectory(fullPath, extensions);
      results = results.concat(subResults);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (extensions.includes(ext)) {
        results.push(fullPath);
      }
    }
  }
  return results;
}

async function testScanner() {
  console.log('TEST: File System Scanner Prototype');
  
  try {
    setupTestFiles();
    
    const foundFiles = await scanDirectory(TEST_DIR);
    
    // Normalize paths for comparison
    const normalized = foundFiles.map(p => path.relative(TEST_DIR, p).replace(/\\/g, '/'));
    
    if (!normalized.includes('vst2/synth.dll')) throw new Error('Missed synth.dll');
    if (!normalized.includes('vst3/effect.vst3')) throw new Error('Missed effect.vst3');
    if (!normalized.includes('nested/level1/deep.vst')) throw new Error('Missed deep.vst');
    
    if (normalized.includes('readme.txt')) throw new Error('Incorrectly included readme.txt');
    
    console.log(`PASS: Found ${foundFiles.length} plugins correctly.`);
    
    // Cleanup
    fs.rmSync(TEST_DIR, { recursive: true, force: true });
    process.exit(0);
    
  } catch (error) {
    console.error(`FAIL: ${error.message}`);
    process.exit(1);
  }
}

testScanner();
