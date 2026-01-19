import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plugin } from '../../../shared/types'
import { usePluginStore } from '../store/usePluginStore'
import { Badge } from './ui/badge'
import { cn } from '../lib/utils'

interface PluginTableProps {
  plugins: Plugin[]
}

export function PluginTable({ plugins }: PluginTableProps): React.ReactElement {
  const { selectedPluginId, setSelectedPluginId } = usePluginStore()

  return (
    <div className="flex-1 overflow-auto p-6 scrollbar-thin scrollbar-thumb-secondary scrollbar-track-transparent">
      <div className="rounded-xl border border-border/40 bg-card/30 backdrop-blur-sm shadow-xl overflow-hidden">
        <table className="min-w-full text-left">
          <thead className="bg-muted/50 sticky top-0 z-10 backdrop-blur-md">
            <tr>
              <th scope="col" className="w-10 px-4 py-3 font-medium text-muted-foreground"></th>
              <th
                scope="col"
                className="px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider"
              >
                Name
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider"
              >
                Rating
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider"
              >
                Category
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider"
              >
                Format
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider"
              >
                Tags
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider"
              >
                Manufacturer
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider"
              >
                Version
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40">
            <AnimatePresence>
              {plugins.length === 0 ? (
                <motion.tr initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <td colSpan={8} className="px-6 py-12 text-center text-muted-foreground italic">
                    No plugins found. Press{' '}
                    <kbd className="px-1 py-0.5 rounded bg-muted text-xs mx-1">Cmd+K</kbd> to search
                    or scan.
                  </td>
                </motion.tr>
              ) : (
                plugins.map((plugin) => (
                  <motion.tr
                    key={plugin.id}
                    layoutId={`plugin-${plugin.id}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    onClick={() => setSelectedPluginId(plugin.id)}
                    className={cn(
                      'cursor-pointer transition-all duration-200 group relative',
                      selectedPluginId === plugin.id
                        ? 'bg-primary/10 hover:bg-primary/15'
                        : 'hover:bg-muted/30 hover:shadow-[0_0_15px_-3px_rgba(56,189,248,0.1)] hover:z-10'
                    )}
                  >
                    <td className="px-4 py-4 text-center">
                      {plugin.is_favorite && (
                        <motion.span
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]"
                          title="Favorite"
                        >
                          ❤️
                        </motion.span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-foreground group-hover:text-primary transition-colors">
                          {plugin.name}
                        </span>
                        {plugin.is_bridged && (
                          <Badge variant="destructive" className="text-[10px] px-1 py-0 h-4">
                            WINE
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-yellow-500/80 group-hover:text-yellow-400 transition-colors">
                      <span className="text-sm tracking-wide">
                        {'★'.repeat(plugin.rating || 0)}
                        <span className="opacity-20">{'★'.repeat(5 - (plugin.rating || 0))}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="outline" className="text-xs bg-muted/50 font-normal">
                        {plugin.category || 'Unknown'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={cn(
                          'px-2 py-0.5 inline-flex text-[10px] font-bold rounded-full border shadow-sm',
                          plugin.format === 'VST3'
                            ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                            : plugin.format === 'VST2'
                              ? 'bg-green-500/10 text-green-400 border-green-500/20'
                              : 'bg-gray-500/10 text-gray-400 border-gray-500/20'
                        )}
                      >
                        {plugin.format}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-1 flex-wrap max-w-[200px]">
                        {(plugin.tags || []).slice(0, 3).map((tag) => (
                          <Badge
                            key={tag}
                            variant="secondary"
                            className="text-[10px] px-1.5 py-0 h-5 font-normal bg-secondary/50"
                          >
                            {tag}
                          </Badge>
                        ))}
                        {(plugin.tags || []).length > 3 && (
                          <span className="text-[10px] text-muted-foreground self-center">
                            +{(plugin.tags || []).length - 3}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground group-hover:text-foreground transition-colors">
                      {plugin.manufacturer || '-'}
                    </td>
                    <td className="px-6 py-4 text-xs font-mono text-muted-foreground/70">
                      {plugin.version || '-'}
                    </td>
                  </motion.tr>
                ))
              )}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
    </div>
  )
}
