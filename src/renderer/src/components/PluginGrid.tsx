import React, { useRef, useState, useEffect } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import { Plugin } from '../../../shared/types'
import { PluginCard } from './PluginCard'
import { usePluginStore } from '../store/usePluginStore'

interface PluginGridProps {
  plugins: Plugin[]
}

const CARD_SIZE = 280
const GAP = 24

export const PluginGrid: React.FC<PluginGridProps> = ({ plugins }) => {
  const parentRef = useRef<HTMLDivElement>(null)
  const { setSelectedPluginId } = usePluginStore()
  const [columns, setColumns] = useState(4)

  // Calculate columns based on container width
  useEffect(() => {
    const container = parentRef.current
    if (!container) return

    const calculateColumns = (): void => {
      const width = container.offsetWidth
      // Account for padding (24px each side = 48px total)
      const availableWidth = width - 48
      // Each column needs CARD_SIZE + GAP (except last column)
      const cols = Math.max(1, Math.floor((availableWidth + GAP) / (CARD_SIZE + GAP)))
      setColumns(cols)
    }

    const resizeObserver = new ResizeObserver(calculateColumns)
    resizeObserver.observe(container)
    calculateColumns()

    return () => resizeObserver.disconnect()
  }, [])

  const rowCount = Math.ceil(plugins.length / columns)
  const rowHeight = CARD_SIZE + GAP

  const rowVirtualizer = useVirtualizer({
    count: rowCount,
    getScrollElement: () => parentRef.current,
    estimateSize: () => rowHeight,
    overscan: 3
  })

  // Force virtualizer to remeasure when columns change
  useEffect(() => {
    rowVirtualizer.measure()
  }, [columns, rowVirtualizer])

  return (
    <div
      ref={parentRef}
      className="flex-1 overflow-y-auto p-6 custom-scrollbar"
      style={{ contain: 'strict' }}
    >
      <div
        className="relative w-full"
        style={{
          height: `${rowVirtualizer.getTotalSize()}px`
        }}
      >
        {rowVirtualizer.getVirtualItems().map((virtualRow) => {
          const startIndex = virtualRow.index * columns
          const rowPlugins = plugins.slice(startIndex, startIndex + columns)

          return (
            <div
              key={`${virtualRow.key}-${columns}`}
              className="absolute top-0 left-0 w-full flex gap-6"
              style={{
                transform: `translateY(${virtualRow.start}px)`
              }}
            >
              {rowPlugins.map((plugin) => (
                <PluginCard
                  key={plugin.id}
                  plugin={plugin}
                  onClick={() => setSelectedPluginId(plugin.id)}
                />
              ))}
            </div>
          )
        })}
      </div>

      {plugins.length === 0 && (
        <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-4">
          <div className="w-16 h-16 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center">
            <span className="text-2xl">?</span>
          </div>
          <p className="text-sm font-medium">No plugins found matching your search.</p>
        </div>
      )}
    </div>
  )
}
