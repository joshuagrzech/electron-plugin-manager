import fs from 'fs';
import path from 'path';
import { PresetParser, PresetMetadata } from './PresetParser';

export class PresetService {
  private parser: PresetParser;
  private readonly parsableExtensions = ['.json', '.xml', '.aupreset', '.vstpreset', '.plist'];

  constructor(parser: PresetParser) {
    this.parser = parser;
  }

  public async scanDirectory(
    dirPath: string, 
    rootScanPath: string = dirPath
  ): Promise<(PresetMetadata & { path: string, folder_path: string })[]> {
    const results: (PresetMetadata & { path: string, folder_path: string })[] = [];
    
    if (!fs.existsSync(dirPath)) return [];

    const entries = await fs.promises.readdir(dirPath, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dirPath, entry.name);
      if (entry.isDirectory()) {
        const subResults = await this.scanDirectory(fullPath, rootScanPath);
        results.push(...subResults);
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        
        // Relative folder path for hierarchy (empty string if at root)
        const relativeDir = path.relative(rootScanPath, dirPath);
        
        let metadata: PresetMetadata;
        
        if (this.parsableExtensions.includes(ext)) {
          metadata = await this.parser.parse(fullPath);
        } else {
          // Index all files, even if not parsable
          metadata = {
            name: path.basename(entry.name, ext),
            content: ''
          };
        }

        results.push({ 
          ...metadata, 
          path: path.resolve(fullPath), 
          folder_path: relativeDir 
        });
      }
    }

    return results;
  }
}
