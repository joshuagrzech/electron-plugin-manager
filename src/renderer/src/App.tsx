import React, { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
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
import { PluginKnowledgeBase } from './components/PluginKnowledgeBase'
import { useAppStore } from './store/useAppStore'
import { Toaster } from './components/ui/toaster'
import { MaintenanceView } from './components/MaintenanceView'
import { MakeASoundView } from './components/MakeASoundView'
import { FindASoundView } from './components/FindASoundView'
import { SessionPrepView } from './components/SessionPrepView'
import { ExploreView } from './components/ExploreView'
import { Plug } from 'lucide-react'
import { ActiveSessionBanner } from './components/ActiveSessionBanner'
import { useActiveSessionStore } from './store/useActiveSessionStore'

import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'

function App(): React.ReactElement {
  useKeyboardShortcuts()
  const [detailTab, setDetailTab] = useState<'info' | 'presets'>('info')
  const {
    plugins,
    loadPlugins,
    selectedPluginId,
    setSelectedPluginId,
    updatePlugin,
    allTags,
    loadAllTags,
    addTag,
    removeTag,
    allManufacturers,
    loadAllManufacturers,
    addPresetPath,
    removePresetPath,
    updatePluginKnowledgeBase
  } = usePluginStore()

  const { activeMode } = useAppStore()
  const { loadActiveSession } = useActiveSessionStore()

  useEffect(() => {
    loadPlugins()
    loadAllTags()
    loadAllManufacturers()
    loadActiveSession()
  }, [loadPlugins, loadAllTags, loadAllManufacturers, loadActiveSession])

  const selectedPlugin = useMemo(
    () => plugins.find((p) => p.id === selectedPluginId),
    [plugins, selectedPluginId]
  )

  return (
    <>
      <ActiveSessionBanner />
      <MainLayout>
        <AnimatePresence mode="wait">
          {activeMode === 'make-sound' && (
            <motion.div
              key="make-sound"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
              className="h-full"
            >
              <MakeASoundView />
            </motion.div>
          )}
          {activeMode === 'find-sound' && (
            <motion.div
              key="find-sound"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
              className="h-full"
            >
              <FindASoundView />
            </motion.div>
          )}
          {activeMode === 'maintenance' && (
            <motion.div
              key="maintenance"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
              className="h-full"
            >
              <MaintenanceView />
            </motion.div>
          )}
          {activeMode === 'session-prep' && (
            <motion.div
              key="session-prep"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
              className="h-full"
            >
              <SessionPrepView />
            </motion.div>
          )}
          {activeMode === 'explore' && (
            <motion.div
              key="explore"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
              className="h-full"
            >
              <ExploreView />
            </motion.div>
          )}
        </AnimatePresence>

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

                    {/* Knowledge Base */}
                    <PluginKnowledgeBase
                      plugin={selectedPlugin}
                      onUpdate={(field, value) => {
                        if (field === 'notes') {
                          // Use existing notes handler
                          updatePlugin(selectedPlugin.id, { notes: value })
                        } else {
                          // Use KB handler
                          updatePluginKnowledgeBase(selectedPlugin.id, field, value)
                        }
                      }}
                    />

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
                    <div className="space-y-4 pt-4 border-t border-gray-800 pb-10">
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
    </>
  )
}

export default App
