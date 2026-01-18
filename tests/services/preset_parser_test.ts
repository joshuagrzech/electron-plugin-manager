import { describe, it } from 'node:test';
import assert from 'node:assert';
import { PresetParser } from '../../src/main/services/PresetParser';
import fs from 'fs';
import path from 'path';

describe('PresetParser', () => {
  const parser = new PresetParser();

  it('should parse JSON presets correctly', async () => {
    const jsonContent = JSON.stringify({
      author: 'Test Author',
      category: 'Lead',
      notes: 'Test Notes'
    });
    const filePath = path.join(__dirname, 'test.json');
    fs.writeFileSync(filePath, jsonContent);

    try {
      const metadata = await parser.parse(filePath);
      assert.strictEqual(metadata.name, 'test');
      assert.strictEqual(metadata.author, 'Test Author');
      assert.strictEqual(metadata.category, 'Lead');
      assert.strictEqual(metadata.notes, 'Test Notes');
    } finally {
      fs.unlinkSync(filePath);
    }
  });

  it('should parse XML presets using heuristic', async () => {
    const xmlContent = `
      <plist>
        <dict>
          <key>author</key>
          <string>XML Author</string>
          <key>category</key>
          <string>Pad</string>
        </dict>
      </plist>
    `;
    const filePath = path.join(__dirname, 'test.xml');
    fs.writeFileSync(filePath, xmlContent);

    try {
      const metadata = await parser.parse(filePath);
      assert.strictEqual(metadata.name, 'test');
      assert.strictEqual(metadata.author, 'XML Author');
      assert.strictEqual(metadata.category, 'Pad');
    } finally {
      fs.unlinkSync(filePath);
    }
  });
});
