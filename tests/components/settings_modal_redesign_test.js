const fs = require('fs');
const path = require('path');
const assert = require('assert');

const projectRoot = path.resolve(__dirname, '../../');
const settingsModalPath = path.join(projectRoot, 'src/renderer/src/components/SettingsModal.tsx');
const yabridgeSettingsPath = path.join(projectRoot, 'src/renderer/src/components/YabridgeSettings.tsx');

console.log('Testing Settings Modal Redesign...');

try {
  // Check SettingsModal
  const settingsContent = fs.readFileSync(settingsModalPath, 'utf8');
  const hasDialog = settingsContent.includes('Dialog');
  assert.ok(hasDialog, 'SettingsModal should use Dialog component');
  
  // Check YabridgeSettings (where Buttons are actually used in this design)
  const yabridgeContent = fs.readFileSync(yabridgeSettingsPath, 'utf8');
  const hasButtons = yabridgeContent.includes('Button');
  assert.ok(hasButtons, 'YabridgeSettings should use shadcn Button');
  
  console.log('✅ Settings Modal redesign test passed');
} catch (error) {
  console.error('❌ Settings Modal redesign test failed:', error.message);
  process.exit(1);
}