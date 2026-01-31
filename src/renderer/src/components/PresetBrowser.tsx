import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { usePresetStore } from '../store/usePresetStore'
import { usePluginStore } from '../store/usePluginStore'
import { StarRating } from './StarRating'
import { FavoriteToggle } from './FavoriteToggle'
import { PresetAnnotationEditor } from './PresetAnnotationEditor'
import { Preset, Plugin } from '../../../shared/types'
import { Search, Filter, Plus, X, ChevronDown } from 'lucide-react'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { cn } from '../lib/utils'
import * as AccordionPrimitive from '@radix-ui/react-accordion'

// Custom Accordion wrapper for this specific layout
const Accordion = AccordionPrimitive.Root
const AccordionItem = AccordionPrimitive.Item
const AccordionContent = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Content>
>(({ className, children, ...props }, ref) => (
  <AccordionPrimitive.Content
    ref={ref}
    className="overflow-hidden text-sm transition-all data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down"
    {...props}
  >
    <div className={cn('pb-4 pt-0', className)}>{children}</div>
  </AccordionPrimitive.Content>
))
AccordionContent.displayName = 'AccordionContent'

export function PresetBrowser(): React.ReactElement {
  const {
    presets,
    loadPresets,
    updatePresetAnnotations,
    associatePlugin,
    disassociatePlugin,
    allTags,
    loadAllTags,
    selectedTags,
    toggleTagFilter,
    searchResults,
    searchPresetsWithFilters,
    isSearching
  } = usePresetStore()
  const { plugins } = usePluginStore()
  const [showFilters, setShowFilters] = useState(false)
  const [localQuery, setLocalQuery] = useState('')

  useEffect(() => {
    loadPresets()
    loadAllTags()
  }, [loadPresets, loadAllTags])

  // Debounced search (300ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      searchPresetsWithFilters(localQuery, selectedTags)
    }, 300)
    return () => clearTimeout(timer)
  }, [localQuery, selectedTags, searchPresetsWithFilters])

  // Display logic: if searching or filters active, use searchResults, else all presets
  const displayedPresets = localQuery || selectedTags.length > 0 ? searchResults : presets

  const handleTagToggle = (tag: string): void => {
    toggleTagFilter(tag)
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-background/50">
      {/* Filter Bar */}
      <div className="px-6 py-4 border-b border-border/50 flex flex-col gap-4 bg-muted/10 backdrop-blur-sm z-10">
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              placeholder="Search presets by name, category, or notes..."
              className="w-full bg-secondary/50 border border-border rounded-md pl-10 pr-4 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-muted-foreground"
            />
          </div>
          <Button
            variant={showFilters ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className="h-9 px-3"
          >
            <Filter className="h-4 w-4 mr-2" />
            Filters
            {selectedTags.length > 0 && (
              <Badge variant="secondary" className="ml-2 h-5 px-1.5 text-[10px]">
                {selectedTags.length}
              </Badge>
            )}
          </Button>
        </div>

        <AnimatePresence>
          {showFilters && allTags.length > 0 && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="flex flex-wrap gap-2 pt-2 pb-1">
                {allTags.map((tag) => (
                  <Badge
                    key={tag}
                    variant={selectedTags.includes(tag) ? 'default' : 'outline'}
                    className={cn(
                      'cursor-pointer hover:bg-primary/90 transition-colors',
                      !selectedTags.includes(tag) && 'hover:bg-muted text-muted-foreground'
                    )}
                    onClick={() => handleTagToggle(tag)}
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Loading state */}
      {isSearching && (
        <div className="px-6 py-2 text-sm text-muted-foreground">Searching...</div>
      )}

      <div className="flex-1 overflow-auto p-6 scrollbar-thin scrollbar-thumb-secondary">
        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {displayedPresets.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-20 text-muted-foreground"
              >
                <Search className="h-12 w-12 mb-4 opacity-20" />
                <p>No presets found matching your filters.</p>
              </motion.div>
            ) : (
              <Accordion type="single" collapsible className="space-y-2">
                {displayedPresets.map((preset, index) => (
                  <motion.div
                    key={preset.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <AccordionItem
                      value={preset.id}
                      className="border border-border/50 rounded-lg bg-card/30 overflow-hidden shadow-sm hover:shadow-md transition-all duration-200"
                    >
                      <div className="flex items-center px-4 py-3 gap-4">
                        <FavoriteToggle
                          isFavorite={!!preset.is_favorite}
                          onToggle={() =>
                            updatePresetAnnotations(preset.id, { is_favorite: !preset.is_favorite })
                          }
                          size="sm"
                        />

                        {/* Main Trigger Area - Wraps Text */}
                        <AccordionPrimitive.Header className="flex flex-1">
                          <AccordionPrimitive.Trigger className="flex flex-1 items-center text-left hover:opacity-80 transition-opacity outline-none">
                            <div className="flex flex-col items-start gap-1">
                              <span className="font-medium text-foreground">{preset.name}</span>
                              <div className="flex items-center gap-2">
                                <Badge
                                  variant="secondary"
                                  className="text-[10px] h-4 px-1 font-normal bg-secondary/50 text-muted-foreground"
                                >
                                  {preset.category || 'Uncategorized'}
                                </Badge>
                                <div className="flex gap-1">
                                  {(preset.tags || []).slice(0, 3).map((t) => (
                                    <span key={t} className="text-[10px] text-muted-foreground/70">
                                      #{t}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </AccordionPrimitive.Trigger>
                        </AccordionPrimitive.Header>

                        {/* Right Side: Rating + Chevron Trigger */}
                        <div className="flex items-center gap-4 mr-2">
                          <StarRating
                            rating={preset.rating || 0}
                            onChange={(r) => updatePresetAnnotations(preset.id, { rating: r })}
                            size="sm"
                          />

                          {/* Separate Chevron Trigger */}
                          <AccordionPrimitive.Trigger className="p-1 rounded-full hover:bg-muted/50 transition-colors [&[data-state=open]>svg]:rotate-180">
                            <ChevronDown className="h-4 w-4 shrink-0 transition-transform duration-200 text-muted-foreground" />
                          </AccordionPrimitive.Trigger>
                        </div>
                      </div>
                      <AccordionContent className="bg-muted/10 px-4 pb-4 pt-2">
                        {/* Notes and Tags Editor */}
                        <PresetAnnotationEditor preset={preset} />

                        {/* Linked Plugins */}
                        <div className="pt-4 mt-4 border-t border-border/30">
                          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                            Linked Plugins
                          </h4>
                          <AssociationManager
                            preset={preset}
                            plugins={plugins}
                            onAssociate={async (pid: string) => {
                              await associatePlugin(preset.id, pid)
                              loadPresets()
                            }}
                            onDisassociate={async (pid: string) => {
                              await disassociatePlugin(preset.id, pid)
                              loadPresets()
                            }}
                          />
                        </div>
                      </AccordionContent>
                    </AccordionItem>
                  </motion.div>
                ))}
              </Accordion>
            )}
          </AnimatePresence>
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
  const associatedPlugins = React.useMemo(
    () => plugins.filter((p) => preset.associated_plugin_ids?.includes(p.id)),
    [plugins, preset.associated_plugin_ids]
  )

  const availablePlugins = React.useMemo(
    () => plugins.filter((p) => !preset.associated_plugin_ids?.includes(p.id)),
    [plugins, preset.associated_plugin_ids]
  )

  return (
    <div className="flex flex-wrap gap-2 items-center">
      {associatedPlugins.map((p) => (
        <Badge
          key={p.id}
          variant="secondary"
          className="pl-2 pr-1 py-1 flex items-center gap-1 group/chip bg-primary/10 text-primary hover:bg-primary/20 border-primary/20"
        >
          {p.name}
          <button
            onClick={() => onDisassociate(p.id)}
            className="ml-1 p-0.5 rounded-full hover:bg-destructive/20 hover:text-destructive transition-colors"
          >
            <X className="h-3 w-3" />
          </button>
        </Badge>
      ))}

      {availablePlugins.length > 0 && (
        <div className="relative inline-block group">
          <Button
            variant="outline"
            size="sm"
            className="h-6 text-xs px-2 border-dashed border-muted-foreground/40 text-muted-foreground hover:text-foreground"
          >
            <Plus className="h-3 w-3 mr-1" /> Link Plugin
          </Button>
          <select
            onChange={(e) => {
              if (e.target.value) onAssociate(e.target.value)
              e.target.value = ''
            }}
            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
          >
            <option value="">Select Plugin...</option>
            {availablePlugins.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  )
}
