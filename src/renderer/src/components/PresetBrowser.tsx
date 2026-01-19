import React, { useEffect, useMemo } from 'react'
import { usePresetStore } from '../store/usePresetStore'
import { usePluginStore } from '../store/usePluginStore'
import { StarRating } from './StarRating'
import { FavoriteToggle } from './FavoriteToggle'
import { Preset, Plugin } from '../../../shared/types'

export function PresetBrowser(): React.ReactElement {
  const {
    presets,
    loadPresets,
    updatePresetAnnotations,
    associatePlugin,
    disassociatePlugin,
    searchQuery,
    setSearchQuery,
    allTags,
    loadAllTags
  } = usePresetStore()
  const { plugins } = usePluginStore()
  const [selectedTags, setSelectedTags] = React.useState<string[]>([])

  useEffect(() => {
    loadPresets()
    loadAllTags()
  }, [loadPresets, loadAllTags])

  const filteredPresets = useMemo(() => {
    return presets.filter((p) => {
      const matchesSearch = !searchQuery || p.name.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesTags =
        selectedTags.length === 0 || selectedTags.every((tag) => p.tags?.includes(tag))
      return matchesSearch && matchesTags
    })
  }, [presets, searchQuery, selectedTags])

  const toggleTag = (tag: string): void => {
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]))
  }

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* Filter Bar */}
      <div className="px-6 py-4 bg-gray-900/30 border-b border-gray-800 flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search presets..."
            className="flex-1 bg-gray-800 border border-gray-700 rounded-md px-3 py-1.5 text-sm text-white focus:outline-none focus:border-electric-blue transition-all"
          />
        </div>

        {allTags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {allTags.map((tag) => (
              <button
                key={tag}
                onClick={() => toggleTag(tag)}
                className={`px-2 py-0.5 rounded text-[10px] border transition-all ${
                  selectedTags.includes(tag)
                    ? 'bg-blue-600/20 text-blue-300 border-blue-600/50'
                    : 'bg-gray-800/50 text-gray-500 border-gray-700 hover:border-gray-600'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex-1 overflow-auto p-6">
        <div className="bg-gray-900 rounded-lg border border-gray-800 shadow-xl overflow-hidden">
          <table className="min-w-full divide-y divide-gray-800">
            <thead className="bg-gray-800 sticky top-0 z-10">
              <tr>
                <th scope="col" className="w-10 px-4 py-3"></th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider"
                >
                  Name
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider"
                >
                  Rating
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider"
                >
                  Category
                </th>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider"
                >
                  Associated Plugins
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800 bg-gray-900/50">
              {filteredPresets.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-gray-500 italic text-sm">
                    No presets found matching your filters.
                  </td>
                </tr>
              ) : (
                filteredPresets.map((preset) => (
                  <tr key={preset.id} className="hover:bg-gray-800/30 transition-colors group">
                    <td className="px-4 py-4 text-center">
                      <FavoriteToggle
                        isFavorite={!!preset.is_favorite}
                        onToggle={() =>
                          updatePresetAnnotations(preset.id, { is_favorite: !preset.is_favorite })
                        }
                        size="sm"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div
                        className="text-sm text-gray-200 font-medium truncate max-w-[250px]"
                        title={preset.name}
                      >
                        {preset.name}
                      </div>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {(preset.tags || []).map((t) => (
                          <span
                            key={t}
                            className="text-[8px] text-blue-500 bg-blue-900/10 px-1 rounded border border-blue-800/10"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <StarRating
                        rating={preset.rating || 0}
                        onChange={(r) => updatePresetAnnotations(preset.id, { rating: r })}
                        size="sm"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-[10px] text-gray-500 font-mono uppercase bg-gray-900/50 px-1.5 py-0.5 rounded border border-gray-800">
                        {preset.category || '-'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <AssociationManager
                        preset={preset}
                        plugins={plugins}
                        onAssociate={async (pid: string) => {
                          await associatePlugin(preset.id, pid)
                          loadPresets() // Reload to reflect association
                        }}
                        onDisassociate={async (pid: string) => {
                          await disassociatePlugin(preset.id, pid)
                          loadPresets() // Reload
                        }}
                      />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

interface AssociationManagerProps {
  preset: Preset & { associated_plugin_ids?: string[] }
  plugins: Plugin[]
  onAssociate: (pluginId: string) => void
  onDisassociate: (pluginId: string) => void
}

function AssociationManager({
  preset,
  plugins,
  onAssociate,
  onDisassociate
}: AssociationManagerProps): React.ReactElement {
  const associatedPlugins = useMemo(
    () => plugins.filter((p) => preset.associated_plugin_ids?.includes(p.id)),
    [plugins, preset.associated_plugin_ids]
  )

  const availablePlugins = useMemo(
    () => plugins.filter((p) => !preset.associated_plugin_ids?.includes(p.id)),
    [plugins, preset.associated_plugin_ids]
  )

  return (
    <div className="flex flex-wrap gap-1.5 items-center">
      {associatedPlugins.map((p) => (
        <span
          key={p.id}
          className="bg-blue-900/20 text-blue-400 border border-blue-800/30 rounded px-1.5 py-0.5 text-[10px] flex items-center gap-1 group/chip"
        >
          {p.name}
          <button
            onClick={() => onDisassociate(p.id)}
            className="hover:text-white transition-colors opacity-30 group-hover/chip:opacity-100"
          >
            ✕
          </button>
        </span>
      ))}

      {availablePlugins.length > 0 && (
        <div className="relative">
          <select
            onChange={(e) => {
              if (e.target.value) onAssociate(e.target.value)
              e.target.value = ''
            }}
            className="bg-transparent border-none text-[10px] text-blue-500 hover:text-blue-400 focus:outline-none cursor-pointer appearance-none outline-none"
          >
            <option value="">+ Link Plugin</option>
            {availablePlugins.map((p) => (
              <option key={p.id} value={p.id} className="bg-gray-900 text-gray-300">
                {p.name}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  )
}
