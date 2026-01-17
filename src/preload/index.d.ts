import { ElectronAPI } from '@electron-toolkit/preload'
import { Plugin } from '../shared/types'

interface PluginManagerAPI {
  getPlugins: () => Promise<Plugin[]>
  startScan: (directories: string[]) => Promise<void>
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: PluginManagerAPI
  }
}
