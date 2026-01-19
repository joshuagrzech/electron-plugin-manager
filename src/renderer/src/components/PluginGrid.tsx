
import React, { useRef, useMemo } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import { Plugin } from '../../../shared/types'
import { PluginCard } from './PluginCard'
import { usePluginStore } from '../store/usePluginStore'

interface PluginGridProps {
  plugins: Plugin[]
}

export const PluginGrid: React.FC<PluginGridProps> = ({ plugins }) => {
  const parentRef = useRef<HTMLDivElement>(null)
  const { setSelectedPluginId } = usePluginStore()

  // We'll use a responsive grid. Since virtualization works best with fixed sizes or 
  // known counts, we'll calculate columns based on container width if possible, 
  // or use a fixed column count for the prototype.
  // For a more robust solution, we'd use a ResizeObserver.
  const columns = 4 // Placeholder fixed columns, should ideally be dynamic
  
  const rowCount = Math.ceil(plugins.length / columns)

  const rowVirtualizer = useVirtualizer({
    count: rowCount,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 300, // Card height (280) + gap (20)
    overscan: 3,
  })

  return (
    <div
      ref={parentRef}
      className="flex-1 overflow-y-auto p-6 custom-scrollbar"
      style={{ contain: 'strict' }}
    >
      <div
        className="relative w-full"
        style={{
          height: `${rowVirtualizer.getTotalSize()}px`,
        }}
      >
        {rowVirtualizer.getVirtualItems().map((virtualRow) => {
          const startIndex = virtualRow.index * columns
          const rowPlugins = plugins.slice(startIndex, startIndex + columns)

          return (
            <div
              key={virtualRow.key}
              className="absolute top-0 left-0 w-full grid grid-cols-4 gap-6"
              style={{
                height: `280px`,
                transform: `translateY(${virtualRow.start}px)`,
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
