import fs from 'fs';
import path from 'path';
import { PresetParser, PresetMetadata } from './PresetParser';

export class PresetService {
  private parser: PresetParser;
  private readonly extensions = ['.json', '.xml', '.aupreset', '.vstpreset'];

  constructor(parser: PresetParser) {
    this.parser = parser;
  }

  public async scanDirectory(dirPath: string): Promise<(PresetMetadata & { path: string })[]> {
    const results: (PresetMetadata & { path: string })[] = [];
    
    if (!fs.existsSync(dirPath)) return [];

    const entries = await fs.promises.readdir(dirPath, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dirPath, entry.name);
      if (entry.isDirectory()) {
        const subResults = await this.scanDirectory(fullPath);
        results.push(...subResults);
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (this.extensions.includes(ext)) {
          const metadata = await this.parser.parse(fullPath);
          results.push({ ...metadata, path: fullPath });
        }
      }
    }

    return results;
  }
}
