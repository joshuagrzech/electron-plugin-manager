const fs = require('fs');
const path = require('path');

try {
  const pkgPath = path.resolve(__dirname, '../package.json');
  if (!fs.existsSync(pkgPath)) {
    throw new Error('package.json not found');
  }

  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  
  if (!pkg.devDependencies || !pkg.devDependencies.electron) {
    throw new Error('electron not found in devDependencies');
  }

  if ((!pkg.dependencies || !pkg.dependencies.react) && (!pkg.devDependencies || !pkg.devDependencies.react)) {
    throw new Error('react not found in dependencies or devDependencies');
  }

  console.log('PASS: Project scaffolding verification passed');
} catch (error) {
  console.error(`FAIL: ${error.message}`);
  process.exit(1);
}
