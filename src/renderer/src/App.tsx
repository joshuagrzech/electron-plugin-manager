import { useEffect, useMemo } from 'react'
import { Layout } from './components/Layout'
import { PluginTable } from './components/PluginTable'
import { DetailDrawer } from './components/DetailDrawer'
import { StarRating } from './components/StarRating'
import { FavoriteToggle } from './components/FavoriteToggle'
import { NoteEditor } from './components/NoteEditor'
import { usePluginStore } from './store/usePluginStore'
import { SettingsModal } from './components/SettingsModal'
import { TaggingSystem } from './components/TaggingSystem'
import { ManufacturerInput } from './components/ManufacturerInput'
import { CategorySelector } from './components/CategorySelector'

function App(): React.ReactElement {
  const { 
    plugins, 
    loadPlugins, 
    selectAndScan, 
    isScanning, 
    selectedPluginId, 
    setSelectedPluginId,
    filter,
    setFilter,
    updatePlugin,
    allTags,
    loadAllTags,
    addTag,
    removeTag,
    allManufacturers,
    loadAllManufacturers,
    selectedTags,
    toggleTagFilter,
    clearTagFilters,
    selectedCategories,
    toggleCategoryFilter,
    clearCategoryFilters
  } = usePluginStore()

  useEffect(() => {
    loadPlugins()
    loadAllTags()
    loadAllManufacturers()
  }, [loadPlugins, loadAllTags, loadAllManufacturers])

  const filteredPlugins = useMemo(() => {
    let result = plugins;

    // 1. Platform/Bridge filter
    if (filter === 'bridged') result = result.filter(p => p.is_bridged);
    else if (filter === 'native') result = result.filter(p => !p.is_bridged);

    // 2. Category filter (OR logic)
    if (selectedCategories.length > 0) {
      result = result.filter(p => selectedCategories.includes(p.category || 'Unknown'));
    }

    // 3. Tag filter (AND logic)
    if (selectedTags.length > 0) {
      result = result.filter(p => 
        selectedTags.every(tag => p.tags?.includes(tag))
      );
    }

    return result;
  }, [plugins, filter, selectedTags, selectedCategories]);

  const selectedPlugin = useMemo(() => 
    plugins.find(p => p.id === selectedPluginId), 
  [plugins, selectedPluginId])

  return (
    <Layout>
      <div className="h-full flex flex-col">
        <header className="px-6 py-4 border-b border-gray-800 bg-gray-900/50 flex justify-between items-center backdrop-blur-md sticky top-0 z-20">
          <h2 className="text-lg font-semibold text-white tracking-tight">
            Library <span className="text-gray-500 text-sm ml-2 font-normal">({filteredPlugins.length} / {plugins.length})</span>
          </h2>
          <div className="flex items-center gap-4">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as any)}
              className="bg-gray-800 text-gray-200 text-sm rounded border border-gray-700 px-3 py-1.5 focus:outline-none focus:border-electric-blue"
            >
              <option value="all">All Plugins</option>
              <option value="native">Native Only</option>
              <option value="bridged">Bridged Only</option>
            </select>
            <button 
              onClick={selectAndScan}
              disabled={isScanning}
              className={`px-4 py-2 text-white text-sm font-medium rounded-md shadow-sm transition-all duration-200 active:scale-95 ${
                isScanning ? 'bg-gray-700 cursor-not-allowed opacity-75' : 'bg-electric-blue hover:bg-blue-600 hover:shadow-md'
              }`}
            >
              {isScanning ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Scanning...
                </span>
              ) : 'Scan Plugins'}
            </button>
          </div>
        </header>
        <PluginTable plugins={filteredPlugins} />
        
        <DetailDrawer 
          isOpen={!!selectedPluginId} 
          onClose={() => setSelectedPluginId(null)}
        >
          {selectedPlugin ? (
            <div className="space-y-6">
              {/* Header with Title and Favorite */}
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">Name</h4>
                  <p className="text-xl font-bold text-white break-words">{selectedPlugin.name}</p>
                </div>
                <FavoriteToggle 
                  isFavorite={!!selectedPlugin.is_favorite} 
                  onToggle={() => updatePlugin(selectedPlugin.id, { is_favorite: !selectedPlugin.is_favorite })} 
                />
              </div>
              
              {/* Rating */}
              <div>
                <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-2">Rating</h4>
                <StarRating 
                  rating={selectedPlugin.rating || 0} 
                  onChange={(r) => updatePlugin(selectedPlugin.id, { rating: r })} 
                />
              </div>

              {/* Metadata Grid */}
              <div className="grid grid-cols-2 gap-4 bg-gray-800/50 p-3 rounded-lg border border-gray-800">
                <div>
                  <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">Format</h4>
                  <p className="text-gray-300">{selectedPlugin.format}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">Version</h4>
                  <p className="text-gray-300 font-mono text-sm">{selectedPlugin.version || 'N/A'}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">Manufacturer</h4>
                  <ManufacturerInput
                    value={selectedPlugin.manufacturer || ''}
                    suggestions={allManufacturers}
                    onChange={(val) => updatePlugin(selectedPlugin.id, { manufacturer: val })}
                  />
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">Category</h4>
                  <CategorySelector
                    value={selectedPlugin.category || ''}
                    onChange={(val) => updatePlugin(selectedPlugin.id, { category: val })}
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-2">Notes</h4>
                <NoteEditor 
                  value={selectedPlugin.notes || ''} 
                  onChange={(val) => updatePlugin(selectedPlugin.id, { notes: val })} 
                />
              </div>

              {/* Tags */}
              <div>
                <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-2">Tags</h4>
                <TaggingSystem
                  tags={selectedPlugin.tags || []}
                  suggestions={allTags}
                  onAddTag={(tag) => addTag(selectedPlugin.id, tag)}
                  onRemoveTag={(tag) => removeTag(selectedPlugin.id, tag)}
                />
              </div>

              {/* Path */}
              <div>
                <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">Path</h4>
                <p className="text-gray-400 text-xs font-mono break-all bg-gray-900 p-2 rounded border border-gray-800">
                  {selectedPlugin.path}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-gray-500 text-center mt-10">No plugin selected</p>
          )}
        </DetailDrawer>
        <SettingsModal />
      </div>
    </Layout>
  )
}

export default App