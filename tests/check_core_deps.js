const pkg = require('../package.json');

const deps = pkg.dependencies || {};

if (!deps['zustand']) {
  console.error('FAIL: zustand not found in dependencies');
  process.exit(1);
}

if (!deps['better-sqlite3']) {
  console.error('FAIL: better-sqlite3 not found in dependencies');
  process.exit(1);
}

console.log('PASS: Core dependencies found');
