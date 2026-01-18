
const fs = require('fs');
const path = require('path');

const COMPONENT_PATH = path.resolve(__dirname, '../../src/renderer/src/components/TaggingSystem.tsx');

function testTaggingSystem() {
  console.log('TEST: TaggingSystem Component Structure');

  try {
    if (!fs.existsSync(COMPONENT_PATH)) {
      throw new Error('TaggingSystem.tsx not found');
    }

    const content = fs.readFileSync(COMPONENT_PATH, 'utf8');

    // 1. Check Export
    if (!content.includes('export function TaggingSystem')) {
      throw new Error('TaggingSystem not exported correctly');
    }

    // 2. Check Props
    if (!content.includes('tags: string[]')) {
      throw new Error('TaggingSystem missing tags prop');
    }
    if (!content.includes('suggestions: string[]')) {
      throw new Error('TaggingSystem missing suggestions prop');
    }
    if (!content.includes('onAddTag: (tag: string) => void')) {
      throw new Error('TaggingSystem missing onAddTag prop');
    }
    if (!content.includes('onRemoveTag: (tag: string) => void')) {
      throw new Error('TaggingSystem missing onRemoveTag prop');
    }

    // 3. Check UI elements (minimal requirements)
    if (!content.includes('input')) {
      throw new Error('TaggingSystem missing input field');
    }

    console.log('PASS: TaggingSystem structure requirements met.');
    process.exit(0);

  } catch (error) {
    console.error(`FAIL: ${error.message}`);
    process.exit(1);
  }
}

testTaggingSystem();
