import { ElectronAPI } from '@electron-toolkit/preload'
import { Plugin } from '../shared/types'

interface PluginManagerAPI {
  getPlugins: () => Promise<Plugin[]>
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: PluginManagerAPI
  }
}
