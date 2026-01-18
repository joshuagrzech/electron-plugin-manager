import child_process from 'child_process';
import { promisify } from 'util';

export interface YabridgeStatus {
  version: string;
  paths: string[];
}

export class YabridgeService {
  async checkInstallation(): Promise<boolean> {
    try {
      await this.execCommand('yabridgectl --version');
      return true;
    } catch (error) {
      return false;
    }
  }

  async getStatus(): Promise<YabridgeStatus> {
    try {
      const { stdout } = await this.execCommand('yabridgectl status');
      return this.parseStatus(stdout);
    } catch (error) {
      throw error;
    }
  }

  async addPath(path: string): Promise<void> {
    this.validatePath(path);
    const safePath = this.escapePath(path);
    await this.execCommand(`yabridgectl add '${safePath}'`);
  }

  async removePath(path: string): Promise<void> {
    this.validatePath(path);
    const safePath = this.escapePath(path);
    await this.execCommand(`yabridgectl rm '${safePath}'`);
  }

  async sync(): Promise<{ stdout: string; stderr: string }> {
    return this.execCommand('yabridgectl sync');
  }

  private validatePath(path: string): void {
    if (!path || path.trim() === '') {
      throw new Error('Invalid path: Path cannot be empty');
    }
    // Basic injection prevention for obvious control characters
    if (/[;&|`$]/.test(path)) {
      throw new Error('Invalid path: Contains unsafe characters');
    }
  }

  private escapePath(path: string): string {
    // Escape single quotes for shell usage
    return path.replace(/'/g, "'\\''");
  }

  // Wrapper to allow easier testing/mocking if needed, 
  // though stubbing child_process.exec should work if done before this is called.
  private execCommand(command: string): Promise<{ stdout: string; stderr: string }> {
    return new Promise((resolve, reject) => {
      child_process.exec(command, (error, stdout, stderr) => {
        if (error) {
          reject(error);
        } else {
          resolve({ stdout: stdout as string, stderr: stderr as string });
        }
      });
    });
  }

  private parseStatus(output: string): YabridgeStatus {
    const lines = output.split('\n');
    let version = '';
    const paths: string[] = [];

    // Parse version
    // "yabridge 3.8.1"
    const versionLine = lines.find(line => line.trim().startsWith('yabridge '));
    if (versionLine) {
      const parts = versionLine.trim().split(' ');
      if (parts.length >= 2) {
        version = parts[1];
      }
    }

    for (const line of lines) {
      const trimmed = line.trim();
      // Match lines starting with / and containing " plugin)" or similar
      // "/home/user/.vst/yabridge (1 plugin)"
      if (trimmed.startsWith('/') && (trimmed.includes(' plugin)') || trimmed.includes('(0 plugins)'))) {
        const lastSpaceIndex = trimmed.lastIndexOf(' (');
        if (lastSpaceIndex !== -1) {
            paths.push(trimmed.substring(0, lastSpaceIndex));
        }
      }
    }

    return { version, paths };
  }
}
