const fs = require('fs');
const path = require('path');

const configPath = path.resolve(__dirname, '../tailwind.config.js'); // Assuming js for now, or ts

if (!fs.existsSync(configPath)) {
  console.error('FAIL: tailwind.config.js not found');
  process.exit(1);
}

const configContent = fs.readFileSync(configPath, 'utf8');

// Simple regex check for now as requiring the config might require dealing with ES modules/TS
const hasCharcoal = /['"]?charcoal['"]?:\s*['"]#121212['"]/i.test(configContent);
const hasElectricBlue = /['"]?electric-blue['"]?:\s*['"]#007AFF['"]/i.test(configContent);

if (!hasCharcoal) {
  console.error('FAIL: Charcoal color (#121212) not found in config');
  process.exit(1);
}

if (!hasElectricBlue) {
  console.error('FAIL: Electric Blue color (#007AFF) not found in config');
  process.exit(1);
}

console.log('PASS: Tailwind theme verification passed');
