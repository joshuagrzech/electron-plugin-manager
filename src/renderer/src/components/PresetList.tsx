import React, { useEffect, useState, useMemo } from 'react'
import { usePresetStore } from '../store/usePresetStore'
import { usePluginStore } from '../store/usePluginStore'
import { Preset } from '../../../shared/types'
import { StarRating } from './StarRating'
import { FavoriteToggle } from './FavoriteToggle'
import { TaggingSystem } from './TaggingSystem'

interface PresetListProps {
  pluginId: string
}

interface TreeNode {
  name: string
  presets: Preset[]
  children: { [key: string]: TreeNode }
}

export function PresetList({ pluginId }: PresetListProps): React.ReactElement {
  const { presets, loadPresets, loadAllTags, isScanning, scanPresets, createManualPreset } =
    usePresetStore()
  const { plugins } = usePluginStore()
  const plugin = useMemo(() => plugins.find((p) => p.id === pluginId), [plugins, pluginId])

  useEffect(() => {
    loadPresets(pluginId)
    loadAllTags()
  }, [pluginId, loadPresets, loadAllTags])

  const presetTree = useMemo(() => {
    const root: TreeNode = { name: '', presets: [], children: {} }
    presets.forEach((preset) => {
      const parts = preset.folder_path ? preset.folder_path.split(/[/\\]/) : []
      let current = root
      parts.forEach((part) => {
        if (!part || part === '.') return
        if (!current.children[part]) {
          current.children[part] = { name: part, presets: [], children: {} }
        }
        current = current.children[part]
      })
      current.presets.push(preset)
    })
    return root
  }, [presets])

  const handleScanFactory = async (): Promise<void> => {
    if (plugin?.factory_preset_path) {
      await scanPresets(pluginId, [plugin.factory_preset_path])
    }
  }

  const handleScanUser = async (): Promise<void> => {
    if (plugin?.user_preset_paths && plugin.user_preset_paths.length > 0) {
      await scanPresets(pluginId, plugin.user_preset_paths)
    }
  }

  const handleScanCustom = async (): Promise<void> => {
    const result = await window.api.selectDirectory()
    if (result && result.length > 0) {
      await scanPresets(pluginId, result)
    }
  }

  const handleAddManual = async (): Promise<void> => {
    const name = prompt('Enter preset name:')
    if (name && name.trim()) {
      try {
        await createManualPreset(pluginId, name.trim())
      } catch (e: unknown) {
        alert(e instanceof Error ? e.message : String(e))
      }
    }
  }

  return (
    <div className="space-y-4 h-full flex flex-col">
      <div className="flex justify-between items-center">
        <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider">
          Presets ({presets.length})
        </h4>
        <div className="flex gap-2">
          {plugin?.user_preset_paths && plugin.user_preset_paths.length > 0 && (
            <button
              onClick={handleAddManual}
              disabled={isScanning}
              className="text-[10px] bg-green-900/30 hover:bg-green-900/50 text-green-300 px-2 py-1 rounded border border-green-800/30 transition-colors"
            >
              + New
            </button>
          )}
          {plugin?.factory_preset_path && (
            <button
              onClick={handleScanFactory}
              disabled={isScanning}
              className="text-[10px] bg-blue-900/30 hover:bg-blue-900/50 text-blue-300 px-2 py-1 rounded border border-blue-800/30 transition-colors"
            >
              Scan Factory
            </button>
          )}
          {plugin?.user_preset_paths && plugin.user_preset_paths.length > 0 && (
            <button
              onClick={handleScanUser}
              disabled={isScanning}
              className="text-[10px] bg-purple-900/30 hover:bg-purple-900/50 text-purple-300 px-2 py-1 rounded border border-purple-800/30 transition-colors"
            >
              Scan User
            </button>
          )}
          <button
            onClick={handleScanCustom}
            disabled={isScanning}
            className="text-[10px] bg-gray-800 hover:bg-gray-700 text-gray-300 px-2 py-1 rounded border border-gray-700 transition-colors"
          >
            {isScanning ? (
              <span className="flex items-center gap-1">
                <svg className="animate-spin h-3 w-3" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                ...
              </span>
            ) : (
              'Scan Folder'
            )}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-800 pb-10 pr-2">
        {presets.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-600">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-10 h-10 mb-2 opacity-20"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 11H5m14 0a2 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
              />
            </svg>
            <p className="italic text-sm">No presets found.</p>
            <p className="text-xs mt-1">Configure paths or scan a folder.</p>
          </div>
        ) : (
          <PresetFolder node={presetTree} depth={0} />
        )}
      </div>
    </div>
  )
}

function PresetFolder({ node, depth }: { node: TreeNode; depth: number }): React.ReactElement {
  const [isOpen, setIsOpen] = useState(depth === 0)

  const childPresetCount = useMemo(() => {
    let count = node.presets.length
    const getCount = (n: TreeNode): void => {
      Object.values(n.children).forEach((c) => {
        count += c.presets.length
        getCount(c)
      })
    }
    getCount(node)
    return count
  }, [node])

  return (
    <div className={depth > 0 ? 'ml-3 border-l border-gray-800/50 pl-2' : ''}>
      {node.name && (
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex items-center gap-2 py-1.5 text-xs font-bold text-gray-400 hover:text-white transition-colors group"
        >
          <span className="text-[10px] opacity-30 group-hover:opacity-100 transition-opacity">
            {isOpen ? '▼' : '▶'}
          </span>
          <span className="truncate">{node.name}</span>
          <span className="text-[10px] text-gray-600 font-normal">({childPresetCount})</span>
        </button>
      )}

      {isOpen && (
        <div className="mt-1 space-y-1">
          {Object.entries(node.children)
            .sort((a, b) => a[0].localeCompare(b[0]))
            .map(([name, child]) => (
              <PresetFolder key={name} node={child} depth={depth + 1} />
            ))}

          <div className="space-y-1">
            {node.presets
              .sort((a, b) => a.name.localeCompare(b.name))
              .map((preset) => (
                <PresetItem key={preset.id} preset={preset} />
              ))}
          </div>
        </div>
      )}
    </div>
  )
}

function PresetItem({ preset }: { preset: Preset }): React.ReactElement {
  const { updatePresetAnnotations, addTag, removeTag, allTags, movePreset, duplicatePreset } =
    usePresetStore()
  const { plugins } = usePluginStore()
  const [isExpanded, setIsExpanded] = useState(false)

  const handleMove = async (): Promise<void> => {
    const res = await window.api.selectDirectory()
    if (!res || res.length === 0) return

    const associatedPlugin = plugins.find(
      (p) => p.id === (preset as Preset & { plugin_id?: string }).plugin_id
    )
    if (!associatedPlugin) return

    const roots = [
      associatedPlugin.factory_preset_path,
      ...(associatedPlugin.user_preset_paths || [])
    ].filter(Boolean) as string[]
    const currentRoot = roots.find((r) => preset.path.startsWith(r))
    if (!currentRoot) {
      alert('Could not determine library root for this preset.')
      return
    }

    await movePreset(preset.id, res[0], currentRoot)
  }

  const handleDuplicate = async (): Promise<void> => {
    const currentExt = preset.path.split('.').pop()
    const newExt = currentExt === 'json' ? '.xml' : '.json'
    await duplicatePreset(preset.id, newExt)
  }

  return (
    <div
      className={`bg-gray-800/20 border rounded px-2 py-1.5 transition-all group cursor-default ml-2 ${
        isExpanded
          ? 'border-blue-900/50 bg-gray-800/40'
          : 'border-transparent hover:border-blue-900/30 hover:bg-gray-800/40'
      }`}
    >
      <div
        className="flex justify-between items-center gap-2"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <FavoriteToggle
            isFavorite={!!preset.is_favorite}
            onToggle={() =>
              updatePresetAnnotations(preset.id, { is_favorite: !preset.is_favorite })
            }
            size="sm"
          />
          <h5 className="text-[11px] font-medium text-gray-300 truncate">{preset.name}</h5>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <StarRating
            rating={preset.rating || 0}
            onChange={(r) => updatePresetAnnotations(preset.id, { rating: r })}
            size="sm"
          />
          {preset.category && (
            <span className="text-[8px] text-gray-500 font-mono uppercase bg-gray-900/50 px-1 rounded border border-gray-800">
              {preset.category}
            </span>
          )}
        </div>
      </div>

      {isExpanded && (
        <div className="mt-3 pt-3 border-t border-gray-800/50 space-y-3">
          <div className="flex gap-2">
            <button
              onClick={handleMove}
              className="flex-1 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded py-1 text-[10px] text-gray-300 transition-colors"
            >
              Move to Folder
            </button>
            <button
              onClick={handleDuplicate}
              className="flex-1 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded py-1 text-[10px] text-gray-300 transition-colors"
            >
              Convert to {preset.path.endsWith('.json') ? '.xml' : '.json'}
            </button>
          </div>

          <div>
            <h6 className="text-[9px] text-gray-500 uppercase tracking-wider mb-1">Tags</h6>
            <TaggingSystem
              tags={preset.tags || []}
              suggestions={allTags}
              onAddTag={(tag) => addTag(preset.id, tag)}
              onRemoveTag={(tag) => removeTag(preset.id, tag)}
            />
          </div>
          {preset.author && (
            <div className="flex justify-between items-center text-[9px] text-gray-500">
              <span>Author: {preset.author}</span>
              {preset.version && <span>v{preset.version}</span>}
            </div>
          )}
        </div>
      )}

      {!isExpanded && (preset.tags || []).length > 0 && (
        <div className="flex gap-1 mt-1 ml-6 overflow-hidden opacity-40 group-hover:opacity-100 transition-opacity">
          {(preset.tags || []).slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="text-[8px] bg-blue-900/10 text-blue-500 px-1 rounded border border-blue-800/10 whitespace-nowrap"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
