import React, { useMemo, useState } from 'react'
import { PluginGrid } from './PluginGrid'
import { CSVExportImport } from './CSVExportImport'
import { usePluginStore } from '../store/usePluginStore'
import { ChevronDown } from 'lucide-react'

export function MakeASoundView(): React.ReactElement {
  const [showCSVTools, setShowCSVTools] = useState(false)
  const {
    plugins,
    loadPlugins,
    selectAndScan,
    isScanning,
    filter,
    setFilter,
    selectedTags,
    selectedCategories
  } = usePluginStore()

  const filteredPlugins = useMemo(() => {
    let result = plugins

    // 1. Platform/Bridge filter
    if (filter === 'bridged') result = result.filter((p) => p.is_bridged)
    else if (filter === 'native') result = result.filter((p) => !p.is_bridged)

    // 2. Category filter (OR logic)
    if (selectedCategories.length > 0) {
      result = result.filter((p) => selectedCategories.includes(p.category || 'Unknown'))
    }

    // 3. Tag filter (AND logic)
    if (selectedTags.length > 0) {
      result = result.filter((p) => selectedTags.every((tag) => p.tags?.includes(tag)))
    }

    return result
  }, [plugins, filter, selectedTags, selectedCategories])

  return (
    <div className="h-full flex flex-col">
      <header className="px-8 py-6 border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-20">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-black text-slate-100 tracking-tighter uppercase">
            Library <span className="text-purple-400">Explorer</span>
            <span className="text-slate-500 text-[10px] ml-4 font-bold tracking-widest">
              ({filteredPlugins.length} / {plugins.length})
            </span>
          </h2>
          <div className="flex items-center gap-4">
            <select
              value={filter}
              onChange={(e) =>
                setFilter(e.target.value as 'all' | 'native' | 'bridged' | 'favorites')
              }
              className="bg-slate-950 text-slate-400 text-xs font-bold rounded-lg border border-slate-800 px-3 py-2 focus:outline-none focus:border-purple-400 transition-colors uppercase tracking-widest"
            >
              <option value="all">All Plugins</option>
              <option value="native">Native Only</option>
              <option value="bridged">Bridged Only</option>
            </select>
            <button
              onClick={loadPlugins}
              disabled={isScanning}
              className={`px-4 py-2 text-slate-950 text-xs font-black uppercase tracking-widest rounded-lg shadow-sm transition-all duration-200 active:scale-95 ${
                isScanning
                  ? 'bg-slate-800 cursor-not-allowed opacity-75'
                  : 'bg-purple-400 hover:bg-purple-300 hover:shadow-purple-400/20'
              }`}
            >
              Refresh
            </button>
            <button
              onClick={selectAndScan}
              disabled={isScanning}
              className={`px-4 py-2 text-slate-950 text-xs font-black uppercase tracking-widest rounded-lg shadow-sm transition-all duration-200 active:scale-95 ${
                isScanning
                  ? 'bg-slate-800 cursor-not-allowed opacity-75'
                  : 'bg-emerald-400 hover:bg-emerald-300 hover:shadow-emerald-400/20'
              }`}
            >
              Scan Plugins
            </button>
            <button
              onClick={() => setShowCSVTools(!showCSVTools)}
              className="px-3 py-2 text-slate-400 text-xs font-bold rounded-lg border border-slate-800 hover:border-slate-700 transition-colors uppercase tracking-widest flex items-center gap-2"
            >
              CSV Tools
              <ChevronDown
                className={`w-3 h-3 transition-transform ${showCSVTools ? 'rotate-180' : ''}`}
              />
            </button>
          </div>
        </div>
        {showCSVTools && (
          <div className="mt-4 pt-4 border-t border-slate-800">
            <CSVExportImport />
          </div>
        )}
      </header>
      <PluginGrid plugins={filteredPlugins} />
    </div>
  )
}
