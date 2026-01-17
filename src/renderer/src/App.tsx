import { Layout } from './components/Layout'
import { PluginTable } from './components/PluginTable'

function App(): JSX.Element {
  return (
    <Layout>
      <div className="h-full flex flex-col">
        <header className="px-6 py-4 border-b border-gray-800 bg-gray-900/50 flex justify-between items-center backdrop-blur-md">
          <h2 className="text-lg font-semibold text-white">Library</h2>
          <button className="px-4 py-2 bg-electric-blue hover:bg-blue-600 text-white text-sm font-medium rounded shadow transition-colors">
            Scan Plugins
          </button>
        </header>
        <PluginTable plugins={[]} />
      </div>
    </Layout>
  )
}

export default App
