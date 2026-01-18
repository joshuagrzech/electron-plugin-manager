import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import { DatabaseManager } from '../db/DatabaseManager';
import { PluginScanner } from './PluginScanner';
import { Plugin, PluginFormat } from '../../shared/types';

export class LibraryService {
  private db: DatabaseManager;
  private scanner: PluginScanner;

  constructor(db: DatabaseManager, scanner: PluginScanner) {
    this.db = db;
    this.scanner = scanner;
  }

  public async scanAndPersist(directories: string[]): Promise<void> {
    const files = await this.scanner.scan(directories);

    for (const file of files) {
      const plugin = this.createPluginEntry(file);
      this.db.upsertPlugin(plugin);
    }
  }

  private createPluginEntry(filePath: string): Plugin {
    const ext = path.extname(filePath).toLowerCase();
    const name = path.basename(filePath, ext);
    let format: PluginFormat = 'VST2';

    if (ext === '.vst3') format = 'VST3';
    if (ext === '.component') format = 'AU';
    if (ext === '.clap') format = 'CLAP';

    const isBridged = filePath.includes('yabridge') || filePath.includes('.wine');

    return {
      id: uuidv4(),
      name: name,
      path: filePath,
      format: format,
      manufacturer: 'Unknown', // To be enhanced with metadata extraction later
      version: '1.0.0',
      is_bridged: isBridged
    };
  }
}
