
import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert';
import { YabridgeService } from '../../../src/main/services/YabridgeService';
import child_process from 'node:child_process';
import sinon from 'sinon';

describe('YabridgeService', () => {
  let yabridgeService;
  let execStub;

  beforeEach(() => {
    yabridgeService = new YabridgeService();
    execStub = sinon.stub(child_process, 'exec');
  });

  afterEach(() => {
    sinon.restore();
  });

  describe('checkInstallation', () => {
    it('should return true if yabridgectl is installed', async () => {
      execStub.yields(null, 'yabridgectl 3.8.1', '');
      const isInstalled = await yabridgeService.checkInstallation();
      assert.strictEqual(isInstalled, true);
    });

    it('should return false if yabridgectl is not found', async () => {
      execStub.yields(new Error('Command not found'), '', 'command not found');
      const isInstalled = await yabridgeService.checkInstallation();
      assert.strictEqual(isInstalled, false);
    });
  });

  describe('getStatus', () => {
    it('should parse yabridgectl status output correctly', async () => {
      const mockVersionOutput = 'yabridgectl 5.1.1';
      const mockStatusOutput = `
yabridge path: <auto>
VST2 location: '/home/jpointer/.vst/yabridge'

/home/user/.wine/drive_c/Program Files/VSTPlugins/
/home/user/.vst3/
`;
      execStub.withArgs('yabridgectl --version').yields(null, mockVersionOutput, '');
      execStub.withArgs('yabridgectl status').yields(null, mockStatusOutput, '');
      
      const status = await yabridgeService.getStatus();
      
      assert.strictEqual(status.version, '5.1.1');
      assert.strictEqual(status.paths.length, 2);
      assert.strictEqual(status.paths[0], '/home/user/.wine/drive_c/Program Files/VSTPlugins/');
      assert.strictEqual(status.paths[1], '/home/user/.vst3/');
    });

    it('should handle errors when fetching status', async () => {
      execStub.withArgs('yabridgectl --version').yields(new Error('Process failed'), '', 'Error');
      
      try {
        await yabridgeService.getStatus();
        assert.fail('Should have thrown an error');
      } catch (error) {
        assert.ok(error);
      }
    });
  });

  describe('addPath', () => {
    it('should execute yabridgectl add with correct path', async () => {
      execStub.yields(null, '', '');
      await yabridgeService.addPath('/home/user/vst');
      assert.ok(execStub.calledWith("yabridgectl add '/home/user/vst'"));
    });

    it('should reject invalid paths', async () => {
      try {
        await yabridgeService.addPath('/home/user/vst; rm -rf /');
        assert.fail('Should have rejected unsafe path');
      } catch (error) {
        assert.match(error.message, /Invalid path/);
      }
    });
  });

  describe('removePath', () => {
    it('should execute yabridgectl rm with correct path', async () => {
      execStub.yields(null, '', '');
      await yabridgeService.removePath('/home/user/vst');
      assert.ok(execStub.calledWith("yabridgectl rm '/home/user/vst'"));
    });
  });

  describe('sync', () => {
    it('should execute yabridgectl sync and return output', async () => {
      execStub.yields(null, 'Sync complete', '');
      const result = await yabridgeService.sync();
      assert.ok(execStub.calledWith('yabridgectl sync'));
      assert.strictEqual(result.stdout, 'Sync complete');
    });

    it('should throw error if sync fails', async () => {
      execStub.yields(new Error('Sync failed'), '', 'Error');
      try {
        await yabridgeService.sync();
        assert.fail('Should have thrown error');
      } catch (error) {
        assert.ok(error);
      }
    });
  });
});
