
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const projectRoot = path.resolve(__dirname, '../../');
const toastPath = path.join(projectRoot, 'src/renderer/src/components/ui/toast.tsx');
const toasterPath = path.join(projectRoot, 'src/renderer/src/components/ui/toaster.tsx');
const useToastPath = path.join(projectRoot, 'src/renderer/src/components/ui/use-toast.ts');

console.log('Testing Toast Notification Implementation...');

try {
  // Check for shadcn toast components
  assert.ok(fs.existsSync(toastPath), 'toast.tsx should exist');
  assert.ok(fs.existsSync(toasterPath), 'toaster.tsx should exist');
  assert.ok(fs.existsSync(useToastPath), 'use-toast.ts should exist');

  console.log('✅ Toast Notification implementation test passed');
} catch (error) {
  console.error('❌ Toast Notification implementation test failed:', error.message);
  process.exit(1);
}
