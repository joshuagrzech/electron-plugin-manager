import fs from 'fs';
import path from 'path';

export class PluginScanner {
  private readonly extensions = ['.dll', '.vst', '.vst3', '.component'];
  private readonly maxDepth: number;

  constructor(maxDepth: number = 5) {
    this.maxDepth = maxDepth;
  }

  public async scan(directories: string[]): Promise<string[]> {
    let results: string[] = [];

    for (const dir of directories) {
      if (fs.existsSync(dir)) {
        const dirResults = await this.scanDirectory(dir, 0);
        results = results.concat(dirResults);
      }
    }

    return results;
  }

  private async scanDirectory(dir: string, depth: number): Promise<string[]> {
    if (depth > this.maxDepth) return [];

    let results: string[] = [];

    try {
      const entries = await fs.promises.readdir(dir, { withFileTypes: true });

      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);

        if (entry.isDirectory()) {
          const subResults = await this.scanDirectory(fullPath, depth + 1);
          results = results.concat(subResults);
        } else if (entry.isFile()) {
          const ext = path.extname(entry.name).toLowerCase();
          if (this.extensions.includes(ext)) {
            results.push(fullPath);
          }
        }
      }
    } catch (error) {
      console.error(`Error scanning directory ${dir}:`, error);
    }

    return results;
  }
}
