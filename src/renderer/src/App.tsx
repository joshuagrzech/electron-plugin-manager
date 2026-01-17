import { useEffect } from 'react'
import { Layout } from './components/Layout'
import { PluginTable } from './components/PluginTable'
import { usePluginStore } from './store/usePluginStore'

function App(): JSX.Element {
  const { plugins, loadPlugins, startScan, isScanning } = usePluginStore()

  useEffect(() => {
    loadPlugins()
  }, [loadPlugins])

  const handleScan = async (): Promise<void> => {
    // Hardcoded path for MVP or trigger IPC to open dialog
    // For now, we'll scan the user's VST folder if known, or prompt
    // Since we can't easily open native dialogs from renderer without more IPC,
    // We will scan a default common path or ask for input.
    // Let's just scan a dummy array or a default path for Linux.
    
    // In a real app, we'd open a dialog.
    // For this prototype, I'll pass a common Linux VST path if exists, 
    // or just trigger it and let the backend handle/fail if path invalid.
    
    // Better: Prompt user for path
    const path = prompt('Enter full path to scan (e.g., /usr/lib/vst3):', '/usr/lib/vst3')
    if (path) {
      await startScan([path])
    }
  }

  return (
    <Layout>
      <div className="h-full flex flex-col">
        <header className="px-6 py-4 border-b border-gray-800 bg-gray-900/50 flex justify-between items-center backdrop-blur-md">
          <h2 className="text-lg font-semibold text-white">Library <span className="text-gray-500 text-sm ml-2">({plugins.length} plugins)</span></h2>
          <button 
            onClick={handleScan}
            disabled={isScanning}
            className={`px-4 py-2 text-white text-sm font-medium rounded shadow transition-colors ${
              isScanning ? 'bg-gray-600 cursor-not-allowed' : 'bg-electric-blue hover:bg-blue-600'
            }`}
          >
            {isScanning ? 'Scanning...' : 'Scan Plugins'}
          </button>
        </header>
        <PluginTable plugins={plugins} />
      </div>
    </Layout>
  )
}

export default App
