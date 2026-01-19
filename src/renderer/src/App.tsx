import React, { useEffect, useMemo, useState } from 'react'
import { PluginGrid } from './components/PluginGrid'
import { MainLayout } from './components/MainLayout'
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
import { useAppStore } from './store/useAppStore'
import { Toaster } from './components/ui/toaster'
import { MaintenanceView } from './components/MaintenanceView'
import { Plug } from 'lucide-react'

import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'

function App(): React.ReactElement {
  useKeyboardShortcuts()
  const [detailTab, setDetailTab] = useState<'info' | 'presets'>('info')
  const {
    plugins,
    loadPlugins,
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

  const { activeMode } = useAppStore()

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

  const renderFindSoundMode = () => {
    if (currentView === 'presets') {
      return (
        <div className="h-full flex flex-col">
          <header className="px-8 py-6 border-b border-slate-800 bg-slate-900/50 flex justify-between items-center backdrop-blur-md sticky top-0 z-20">
            <h2 className="text-xl font-black text-slate-100 tracking-tighter uppercase">
              Presets <span className="text-cyan-400">Browser</span>
            </h2>
          </header>
          <PresetBrowser />
        </div>
      )
    }

    return (
      <div className="h-full flex flex-col">
        <header className="px-8 py-6 border-b border-slate-800 bg-slate-900/50 flex justify-between items-center backdrop-blur-md sticky top-0 z-20">
          <h2 className="text-xl font-black text-slate-100 tracking-tighter uppercase">
            Library <span className="text-cyan-400">Explorer</span>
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
              className="bg-slate-950 text-slate-400 text-xs font-bold rounded-lg border border-slate-800 px-3 py-2 focus:outline-none focus:border-cyan-400 transition-colors uppercase tracking-widest"
            >
              <option value="all">All Plugins</option>
              <option value="native">Native Only</option>
              <option value="bridged">Bridged Only</option>
            </select>
            <button
              onClick={scanAllPresets}
              disabled={isScanning}
              className={`px-4 py-2 text-slate-950 text-xs font-black uppercase tracking-widest rounded-lg shadow-sm transition-all duration-200 active:scale-95 ${
                isScanning
                  ? 'bg-slate-800 cursor-not-allowed opacity-75'
                  : 'bg-cyan-400 hover:bg-cyan-300 hover:shadow-cyan-400/20'
              }`}
            >
              Scan All Presets
            </button>
          </div>
        </header>
        <PluginGrid plugins={filteredPlugins} />
      </div>
    )
  }

  return (
    <MainLayout>
      {activeMode === 'find-sound' ? renderFindSoundMode() : <MaintenanceView />}

      <DetailDrawer isOpen={!!selectedPluginId} onClose={() => setSelectedPluginId(null)}>
        {selectedPlugin ? (
          <div className="flex flex-col h-full">
            {/* Tabs */}
            <div className="flex border-b border-slate-800 mb-6">
              <button
                onClick={() => setDetailTab('info')}
                className={`px-4 py-2 text-[10px] font-black uppercase tracking-widest transition-colors border-b-2 ${
                  detailTab === 'info'
                    ? 'border-cyan-400 text-cyan-400'
                    : 'border-transparent text-slate-500 hover:text-slate-300'
                }`}
              >
                Info
              </button>
              <button
                onClick={() => setDetailTab('presets')}
                className={`px-4 py-2 text-[10px] font-black uppercase tracking-widest transition-colors border-b-2 ${
                  detailTab === 'presets'
                    ? 'border-cyan-400 text-cyan-400'
                    : 'border-transparent text-slate-500 hover:text-slate-300'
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
                      <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">
                        Plugin Identity
                      </h4>
                      <p className="text-xl font-black text-slate-100 break-words leading-tight">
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
                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">
                      Studio Rating
                    </h4>
                    <StarRating
                      rating={selectedPlugin.rating || 0}
                      onChange={(r) => updatePlugin(selectedPlugin.id, { rating: r })}
                    />
                  </div>

                  {/* Metadata Grid */}
                  <div className="grid grid-cols-2 gap-4 bg-slate-950/50 p-4 rounded-xl border border-slate-800">
                    <div>
                      <h4 className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-1">
                        Format
                      </h4>
                      <p className="text-slate-300 font-bold text-xs">{selectedPlugin.format}</p>
                    </div>
                    <div>
                      <h4 className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-1">
                        Version
                      </h4>
                      <p className="text-slate-400 font-mono text-xs">
                        {selectedPlugin.version || 'N/A'}
                      </p>
                    </div>
                    <div>
                      <h4 className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-1">
                        Manufacturer
                      </h4>
                      <ManufacturerInput
                        value={selectedPlugin.manufacturer || ''}
                        suggestions={allManufacturers}
                        onChange={(val) => updatePlugin(selectedPlugin.id, { manufacturer: val })}
                      />
                    </div>
                    <div>
                      <h4 className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-1">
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
                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">
                      Engineer Notes
                    </h4>
                    <NoteEditor
                      value={selectedPlugin.notes || ''}
                      onChange={(val) => updatePlugin(selectedPlugin.id, { notes: val })}
                    />
                  </div>

                  {/* Tags */}
                  <div>
                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">
                      Smart Tags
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
                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">
                      System Path
                    </h4>
                    <p className="text-slate-500 text-[10px] font-mono break-all bg-slate-950 p-3 rounded-lg border border-slate-800">
                      {selectedPlugin.path}
                    </p>
                  </div>

                  {/* Preset Locations */}
                  <div className="space-y-4 pt-4 border-t border-slate-800 pb-10">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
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
                          className="text-[9px] font-black uppercase bg-slate-800 hover:bg-slate-700 px-2 py-1 rounded border border-slate-700 text-slate-300"
                        >
                          Set Path
                        </button>
                      </div>
                      <div className="flex justify-between items-center bg-slate-950/50 p-3 rounded-lg border border-slate-800/50">
                        <p className="text-slate-500 text-[10px] font-mono truncate flex-1">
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
                            className="text-rose-500 text-xs ml-2 hover:text-rose-400"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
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
                          className="text-[9px] font-black uppercase bg-slate-800 hover:bg-slate-700 px-2 py-1 rounded border border-slate-700 text-slate-300"
                        >
                          + Add Folder
                        </button>
                      </div>
                      <div className="space-y-2">
                        {(selectedPlugin.user_preset_paths || []).map((path) => (
                          <div
                            key={path}
                            className="flex justify-between items-center bg-slate-950/50 p-3 rounded-lg border border-slate-800/50"
                          >
                            <p className="text-slate-500 text-[10px] font-mono truncate flex-1">
                              {path}
                            </p>
                            <button
                              onClick={() => removePresetPath(selectedPlugin.id, path)}
                              className="text-rose-500 text-xs ml-2 hover:text-rose-400"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                        {(!selectedPlugin.user_preset_paths ||
                          selectedPlugin.user_preset_paths.length === 0) && (
                          <p className="text-slate-700 text-[10px] font-bold italic tracking-wider">
                            No user folders defined
                          </p>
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
          <div className="h-full flex flex-col items-center justify-center p-10 text-center">
            <div className="w-16 h-16 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center mb-4">
              <Plug className="w-8 h-8 text-slate-700" />
            </div>
            <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">
              No plugin selected
            </p>
          </div>
        )}
      </DetailDrawer>
      <SettingsModal />
      <Toaster />
    </MainLayout>
  )
}

export default App
