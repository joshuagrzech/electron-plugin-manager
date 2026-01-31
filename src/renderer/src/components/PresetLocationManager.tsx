import React, { useEffect, useState } from 'react'
import { Button } from './ui/button'
import { FolderOpen, Trash2 } from 'lucide-react'
import { Plugin } from '../../../shared/types'

interface PresetLocationManagerProps {
  plugin: Plugin
  onPathsChanged: () => void
}

export function PresetLocationManager({
  plugin,
  onPathsChanged
}: PresetLocationManagerProps): React.ReactElement {
  const [paths, setPaths] = useState<{ path: string; type: string }[]>([])

  useEffect(() => {
    loadPaths()
  }, [plugin.id])

  const loadPaths = async (): Promise<void> => {
    try {
      const result = await window.api.getPresetPaths(plugin.id)
      setPaths(result)
    } catch (error) {
      console.error('Failed to load preset paths:', error)
    }
  }

  const handleAddPath = async (type: 'factory' | 'user'): Promise<void> => {
    const selectedPath = await window.api.selectFolder()
    if (!selectedPath) return

    try {
      await window.api.addPresetPath(plugin.id, selectedPath, type)
      await loadPaths()
      onPathsChanged()
    } catch (error) {
      console.error('Failed to add preset path:', error)
    }
  }

  const handleRemovePath = async (path: string): Promise<void> => {
    try {
      await window.api.removePresetPath(plugin.id, path)
      await loadPaths()
      onPathsChanged()
    } catch (error) {
      console.error('Failed to remove preset path:', error)
    }
  }

  const factoryPath = paths.find((p) => p.type === 'factory')
  const userPaths = paths.filter((p) => p.type === 'user')

  return (
    <div className="w-full space-y-4">
      <div>
        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Preset Locations
        </label>
        <p className="text-xs text-muted-foreground mt-1">
          Configure where this plugin stores presets
        </p>
      </div>

      {/* Factory Presets */}
      <div>
        <label className="text-xs font-semibold text-muted-foreground">Factory Presets</label>
        {factoryPath ? (
          <div className="flex items-center gap-2 mt-2 p-2 bg-secondary/30 rounded border border-border/50">
            <span className="text-xs font-mono flex-1 truncate" title={factoryPath.path}>
              {factoryPath.path}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleRemovePath(factoryPath.path)}
              className="h-7 w-7 p-0"
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        ) : (
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleAddPath('factory')}
            className="mt-2"
          >
            <FolderOpen className="h-3 w-3 mr-2" />
            Set Factory Path
          </Button>
        )}
      </div>

      {/* User Presets */}
      <div>
        <label className="text-xs font-semibold text-muted-foreground">
          User Presets ({userPaths.length})
        </label>
        <div className="space-y-2 mt-2">
          {userPaths.map((p) => (
            <div
              key={p.path}
              className="flex items-center gap-2 p-2 bg-secondary/30 rounded border border-border/50"
            >
              <span className="text-xs font-mono flex-1 truncate" title={p.path}>
                {p.path}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleRemovePath(p.path)}
                className="h-7 w-7 p-0"
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          ))}
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleAddPath('user')}
            className="w-full"
          >
            <FolderOpen className="h-3 w-3 mr-2" />
            Add User Path
          </Button>
        </div>
      </div>
    </div>
  )
}
