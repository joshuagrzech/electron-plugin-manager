import { app, shell, BrowserWindow, ipcMain, dialog } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { DatabaseManager } from './db/DatabaseManager'
import { PluginScanner } from './services/PluginScanner'
import { LibraryService } from './services/LibraryService'
import { YabridgeService } from './services/YabridgeService'
import { PresetParser } from './services/PresetParser'
import { PresetService } from './services/PresetService'
import { v4 as uuidv4 } from 'uuid'

// Initialize Services
let dbManager: DatabaseManager
let pluginScanner: PluginScanner
let libraryService: LibraryService
let yabridgeService: YabridgeService
let presetParser: PresetParser
let presetService: PresetService

function createWindow(): void {
  // Create the browser window.
  const mainWindow = new BrowserWindow({
    width: 900,
    height: 670,
    minWidth: 800,
    minHeight: 600,
    show: false,
    autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // HMR for renderer base on electron-vite cli.
  // Load the remote URL for development or the local html file for production.
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  // Set app user model id for windows
  electronApp.setAppUserModelId('com.electron')

  // Default open or close DevTools by F12 in development
  // and ignore CommandOrControl + R in production.
  // see https://github.com/alex8088/electron-toolkit/tree/master/packages/utils
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // Initialize Database & Services
  dbManager = new DatabaseManager()
  pluginScanner = new PluginScanner()
  libraryService = new LibraryService(dbManager, pluginScanner)
  yabridgeService = new YabridgeService()
  presetParser = new PresetParser()
  presetService = new PresetService(presetParser)

  // IPC Handlers
  ipcMain.handle('db:get-plugins', () => {
    return dbManager.getAllPlugins()
  })

  // Preset Handlers
  ipcMain.handle('db:get-presets-for-plugin', (_, pluginId) => {
    return dbManager.getPresetsForPlugin(pluginId)
  })

  ipcMain.handle('db:get-all-presets', () => {
    return dbManager.getAllPresets()
  })

  ipcMain.handle('db:upsert-preset', (_, preset) => {
    return dbManager.upsertPreset(preset)
  })

  ipcMain.handle('presets:scan', async (_, pluginId, directories: string[]) => {
    for (const dir of directories) {
      const results = await presetService.scanDirectory(dir)
      for (const result of results) {
        dbManager.upsertPreset({
          ...result,
          id: uuidv4(),
          plugin_id: pluginId
        })
      }
    }
  })

  // Yabridge Handlers
  ipcMain.handle('yabridge:check-install', () => yabridgeService.checkInstallation())
  ipcMain.handle('yabridge:get-status', () => yabridgeService.getStatus())
  ipcMain.handle('yabridge:add-path', (_, path) => yabridgeService.addPath(path))
  ipcMain.handle('yabridge:remove-path', (_, path) => yabridgeService.removePath(path))
  ipcMain.handle('yabridge:sync', () => yabridgeService.sync())

  ipcMain.handle('db:update-plugin-annotations', (_, id, updates) => {
    dbManager.updatePluginAnnotations(id, updates)
  })

  ipcMain.handle('db:get-all-manufacturers', () => {
    return dbManager.getAllManufacturers()
  })

  ipcMain.handle('db:get-all-tags', () => {
    return dbManager.getAllTags()
  })

  ipcMain.handle('db:get-plugin-tags', (_, pluginId) => {
    return dbManager.getPluginTags(pluginId)
  })

  ipcMain.handle('db:add-plugin-tag', (_, pluginId, tagName) => {
    dbManager.addPluginTag(pluginId, tagName)
  })

  ipcMain.handle('db:remove-plugin-tag', (_, pluginId, tagName) => {
    dbManager.removePluginTag(pluginId, tagName)
  })

  ipcMain.handle('db:delete-tag-global', (_, tagName) => {
    dbManager.deleteTagGlobal(tagName)
  })

  ipcMain.handle('scanner:start', async (_, directories: string[]) => {
    await libraryService.scanAndPersist(directories)
  })

  ipcMain.handle('dialog:openDirectory', async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openDirectory', 'multiSelections']
    })
    return result.canceled ? null : result.filePaths
  })

  createWindow()

  app.on('activate', function () {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and require them here.
