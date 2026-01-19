import { useEffect, useMemo, useState } from 'react'
import { PluginGrid } from './components/PluginGrid'
import { MainLayout } from './components/MainLayout'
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
import { PresetList } from './components/PresetList'
import { PresetBrowser } from './components/PresetBrowser'
import { usePresetStore } from './store/usePresetStore'
import { Toaster } from './components/ui/toaster'

import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'

function App(): React.ReactElement {
  useKeyboardShortcuts()
  const [detailTab, setDetailTab] = useState<'info' | 'presets'>('info')
  const {
    plugins,
    loadPlugins,
    selectAndScan,
    isScanning: isPluginScanning,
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
    selectedCategories,
    currentView,
    addPresetPath,
    removePresetPath
  } = usePluginStore()

  const { scanAllPresets, isScanning: isPresetScanning } = usePresetStore()
  const isScanning = isPluginScanning || isPresetScanning

  useEffect(() => {
    loadPlugins()
    loadAllTags()
    loadAllManufacturers()
  }, [loadPlugins, loadAllTags, loadAllManufacturers])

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

  const selectedPlugin = useMemo(
    () => plugins.find((p) => p.id === selectedPluginId),
    [plugins, selectedPluginId]
  )

  return (
    <MainLayout>
      {currentView === 'plugins' ? (
        <div className="h-full flex flex-col">
          <header className="px-6 py-4 border-b border-gray-800 bg-gray-900/50 flex justify-between items-center backdrop-blur-md sticky top-0 z-20">
            <h2 className="text-lg font-semibold text-white tracking-tight">
              Library{' '}
              <span className="text-gray-500 text-sm ml-2 font-normal">
                ({filteredPlugins.length} / {plugins.length})
              </span>
            </h2>
            <div className="flex items-center gap-4">
              <select
                value={filter}
                onChange={(e) =>
                  setFilter(e.target.value as 'all' | 'native' | 'bridged' | 'favorites')
                }
                className="bg-gray-800 text-gray-200 text-sm rounded border border-gray-700 px-3 py-1.5 focus:outline-none focus:border-electric-blue"
              >
                <option value="all">All Plugins</option>
                <option value="native">Native Only</option>
                <option value="bridged">Bridged Only</option>
              </select>
              <button
                onClick={scanAllPresets}
                disabled={isScanning}
                className={`px-4 py-2 text-white text-sm font-medium rounded-md shadow-sm transition-all duration-200 active:scale-95 ${
                  isScanning
                    ? 'bg-gray-700 cursor-not-allowed opacity-75'
                    : 'bg-purple-600 hover:bg-purple-500 hover:shadow-md'
                }`}
              >
                {isPresetScanning ? (
                  <span className="flex items-center gap-2">
                    <svg
                      className="animate-spin h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Scanning...
                  </span>
                ) : (
                  'Scan All Presets'
                )}
              </button>
              <button
                onClick={selectAndScan}
                disabled={isScanning}
                className={`px-4 py-2 text-white text-sm font-medium rounded-md shadow-sm transition-all duration-200 active:scale-95 ${
                  isPluginScanning
                    ? 'bg-gray-700 cursor-not-allowed opacity-75'
                    : 'bg-electric-blue hover:bg-blue-600 hover:shadow-md'
                }`}
              >
                {isPluginScanning ? (
                  <span className="flex items-center gap-2">
                    <svg
                      className="animate-spin h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Scanning...
                  </span>
                ) : (
                  'Scan Plugins'
                )}
              </button>
            </div>
          </header>
                      <PluginGrid plugins={filteredPlugins} />
                    </div>
                  ) : (        <div className="h-full flex flex-col">
          <header className="px-6 py-4 border-b border-gray-800 bg-gray-900/50 flex justify-between items-center backdrop-blur-md sticky top-0 z-20">
            <h2 className="text-lg font-semibold text-white tracking-tight">Presets Browser</h2>
          </header>
          <PresetBrowser />
        </div>
      )}

      <DetailDrawer isOpen={!!selectedPluginId} onClose={() => setSelectedPluginId(null)}>
        {selectedPlugin ? (
          <div className="flex flex-col h-full">
            {/* Tabs */}
            <div className="flex border-b border-gray-800 mb-6">
              <button
                onClick={() => setDetailTab('info')}
                className={`px-4 py-2 text-sm font-medium transition-colors border-b-2 ${
                  detailTab === 'info'
                    ? 'border-electric-blue text-white'
                    : 'border-transparent text-gray-500 hover:text-gray-300'
                }`}
              >
                Info
              </button>
              <button
                onClick={() => setDetailTab('presets')}
                className={`px-4 py-2 text-sm font-medium transition-colors border-b-2 ${
                  detailTab === 'presets'
                    ? 'border-electric-blue text-white'
                    : 'border-transparent text-gray-500 hover:text-gray-300'
                }`}
              >
                Presets
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-6">
              {detailTab === 'info' ? (
                <>
                  {/* Header with Title and Favorite */}
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">
                        Name
                      </h4>
                      <p className="text-xl font-bold text-white break-words">
                        {selectedPlugin.name}
                      </p>
                    </div>
                    <FavoriteToggle
                      isFavorite={!!selectedPlugin.is_favorite}
                      onToggle={() =>
                        updatePlugin(selectedPlugin.id, {
                          is_favorite: !selectedPlugin.is_favorite
                        })
                      }
                    />
                  </div>

                  {/* Rating */}
                  <div>
                    <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-2">
                      Rating
                    </h4>
                    <StarRating
                      rating={selectedPlugin.rating || 0}
                      onChange={(r) => updatePlugin(selectedPlugin.id, { rating: r })}
                    />
                  </div>

                  {/* Metadata Grid */}
                  <div className="grid grid-cols-2 gap-4 bg-gray-800/50 p-3 rounded-lg border border-gray-800">
                    <div>
                      <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">
                        Format
                      </h4>
                      <p className="text-gray-300">{selectedPlugin.format}</p>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">
                        Version
                      </h4>
                      <p className="text-gray-300 font-mono text-sm">
                        {selectedPlugin.version || 'N/A'}
                      </p>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">
                        Manufacturer
                      </h4>
                      <ManufacturerInput
                        value={selectedPlugin.manufacturer || ''}
                        suggestions={allManufacturers}
                        onChange={(val) => updatePlugin(selectedPlugin.id, { manufacturer: val })}
                      />
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">
                        Category
                      </h4>
                      <CategorySelector
                        value={selectedPlugin.category || ''}
                        onChange={(val) => updatePlugin(selectedPlugin.id, { category: val })}
                      />
                    </div>
                  </div>

                  {/* Notes */}
                  <div>
                    <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-2">
                      Notes
                    </h4>
                    <NoteEditor
                      value={selectedPlugin.notes || ''}
                      onChange={(val) => updatePlugin(selectedPlugin.id, { notes: val })}
                    />
                  </div>

                  {/* Tags */}
                  <div>
                    <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-2">
                      Tags
                    </h4>
                    <TaggingSystem
                      tags={selectedPlugin.tags || []}
                      suggestions={allTags}
                      onAddTag={(tag) => addTag(selectedPlugin.id, tag)}
                      onRemoveTag={(tag) => removeTag(selectedPlugin.id, tag)}
                    />
                  </div>

                  {/* Path */}
                  <div>
                    <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">
                      Path
                    </h4>
                    <p className="text-gray-400 text-xs font-mono break-all bg-gray-900 p-2 rounded border border-gray-800">
                      {selectedPlugin.path}
                    </p>
                  </div>

                  {/* Preset Locations */}
                  <div className="space-y-4 pt-4 border-t border-gray-800 pb-10">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider">
                          Factory Presets
                        </h4>
                        <button
                          onClick={async () => {
                            const res = await window.api.selectDirectory()
                            if (res && res.length > 0) {
                              try {
                                await addPresetPath(selectedPlugin.id, res[0], 'factory')
                              } catch (e: unknown) {
                                alert(e instanceof Error ? e.message : String(e))
                              }
                            }
                          }}
                          className="text-[10px] bg-gray-800 hover:bg-gray-700 px-2 py-1 rounded border border-gray-700 text-gray-300"
                        >
                          Set
                        </button>
                      </div>
                      <div className="flex justify-between items-center bg-gray-900/50 p-2 rounded border border-gray-800/50">
                        <p className="text-gray-400 text-xs font-mono truncate flex-1">
                          {selectedPlugin.factory_preset_path || 'Not set'}
                        </p>
                        {selectedPlugin.factory_preset_path && (
                          <button
                            onClick={() =>
                              removePresetPath(
                                selectedPlugin.id,
                                selectedPlugin.factory_preset_path!
                              )
                            }
                            className="text-red-500 text-xs ml-2 hover:text-red-400"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider">
                          User Presets
                        </h4>
                        <button
                          onClick={async () => {
                            const res = await window.api.selectDirectory()
                            if (res && res.length > 0) {
                              try {
                                await addPresetPath(selectedPlugin.id, res[0], 'user')
                              } catch (e: unknown) {
                                alert(e instanceof Error ? e.message : String(e))
                              }
                            }
                          }}
                          className="text-[10px] bg-gray-800 hover:bg-gray-700 px-2 py-1 rounded border border-gray-700 text-gray-300"
                        >
                          + Add Folder
                        </button>
                      </div>
                      <div className="space-y-1">
                        {(selectedPlugin.user_preset_paths || []).map((path) => (
                          <div
                            key={path}
                            className="flex justify-between items-center bg-gray-900/50 p-2 rounded border border-gray-800/50"
                          >
                            <p className="text-gray-400 text-xs font-mono truncate flex-1">
                              {path}
                            </p>
                            <button
                              onClick={() => removePresetPath(selectedPlugin.id, path)}
                              className="text-red-500 text-xs ml-2 hover:text-red-400"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                        {(!selectedPlugin.user_preset_paths ||
                          selectedPlugin.user_preset_paths.length === 0) && (
                          <p className="text-gray-600 text-[10px] italic">No user folders set</p>
                        )}
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <PresetList pluginId={selectedPlugin.id} />
              )}
            </div>
          </div>
        ) : (
          <p className="text-gray-500 text-center mt-10">No plugin selected</p>
        )}
      </DetailDrawer>
      <SettingsModal />
      <Toaster />
    </MainLayout>
  )
}

export default App
