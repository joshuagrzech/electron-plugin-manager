import React from 'react'
import { motion } from 'framer-motion'
import { Library, ListMusic, Settings, FolderTree, Tag, X, Check } from 'lucide-react'
import { usePluginStore } from '../store/usePluginStore'
import { Button } from './ui/button'
import { cn } from '../lib/utils'

export function Sidebar(): React.ReactElement {
  const {
    setSettingsOpen,
    allTags,
    selectedTags,
    toggleTagFilter,
    clearTagFilters,
    deleteTagGlobal,
    selectedCategories,
    toggleCategoryFilter,
    clearCategoryFilters,
    currentView,
    setCurrentView
  } = usePluginStore()
  const isLinux = window.api.platform === 'linux'

  const categories = ['Instrument', 'Audio Effect', 'MIDI Effect', 'Utility', 'Unknown']

  const handleDeleteTag = (e: React.MouseEvent, tag: string): void => {
    e.stopPropagation()
    if (confirm(`Are you sure you want to delete the tag "${tag}" globally?`)) {
      deleteTagGlobal(tag)
    }
  }

  return (
    <aside className="w-64 bg-background/95 backdrop-blur-md border-r border-border flex flex-col z-20 shadow-xl overflow-hidden">
      {/* Logo Area */}
      <div className="p-6 flex items-center gap-3">
        <div className="p-2 rounded-lg bg-card border border-border shadow-sm">
          <img src="../assets/electron.svg" alt="Logo" className="w-6 h-6 opacity-90" />
        </div>
        <h1 className="font-bold text-foreground tracking-tight">Plugin Manager</h1>
      </div>

      {/* Navigation */}
      <nav className="px-4 mb-8">
        <div className="space-y-1">
          <Button
            variant={currentView === 'plugins' ? 'secondary' : 'ghost'}
            className={cn(
              "w-full justify-start gap-3", 
              currentView === 'plugins' && "bg-secondary text-secondary-foreground shadow-sm"
            )}
            onClick={() => setCurrentView('plugins')}
          >
            <Library className="w-4 h-4" />
            Library
          </Button>

          <Button
            variant={currentView === 'presets' ? 'secondary' : 'ghost'}
            className={cn(
              "w-full justify-start gap-3", 
              currentView === 'presets' && "bg-secondary text-secondary-foreground shadow-sm"
            )}
            onClick={() => setCurrentView('presets')}
          >
            <ListMusic className="w-4 h-4" />
            Presets
          </Button>

          {isLinux && (
            <Button
              variant="ghost"
              className="w-full justify-start gap-3"
              onClick={() => setSettingsOpen(true)}
            >
              <Settings className="w-4 h-4" />
              Settings
            </Button>
          )}
        </div>
      </nav>

      {/* Categories Section */}
      <div className="px-4 mb-6">
        <div className="flex items-center justify-between mb-3 px-2">
          <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest">
            <FolderTree className="w-3 h-3" />
            Categories
          </div>
          {selectedCategories.length > 0 && (
            <button
              onClick={clearCategoryFilters}
              className="text-[10px] text-primary hover:underline"
            >
              Clear
            </button>
          )}
        </div>
        <div className="space-y-1">
          {categories.map((cat) => (
            <motion.button
              key={cat}
              whileHover={{ scale: 1.02, x: 2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => toggleCategoryFilter(cat)}
              className={cn(
                "w-full flex items-center justify-between px-3 py-1.5 rounded-md text-sm transition-all border",
                selectedCategories.includes(cat)
                  ? 'bg-primary/10 text-primary border-primary/20'
                  : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground border-transparent'
              )}
            >
              <span className="truncate">{cat}</span>
              {selectedCategories.includes(cat) && <Check className="w-3 h-3" />}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Tags Section */}
      <div className="flex-1 px-4 flex flex-col min-h-0">
        <div className="flex items-center justify-between mb-3 px-2">
          <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest">
            <Tag className="w-3 h-3" />
            Tags
          </div>
          {selectedTags.length > 0 && (
            <button
              onClick={clearTagFilters}
              className="text-[10px] text-primary hover:underline"
            >
              Clear
            </button>
          )}
        </div>
        <div className="flex-1 overflow-y-auto space-y-1 pb-6 scrollbar-thin scrollbar-thumb-muted">
          {allTags.length === 0 ? (
            <p className="px-3 text-xs text-muted-foreground italic">No tags yet</p>
          ) : (
            allTags.map((tag) => (
              <motion.button
                key={tag}
                whileHover={{ scale: 1.02, x: 2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => toggleTagFilter(tag)}
                className={cn(
                  "w-full group flex items-center justify-between px-3 py-1.5 rounded-md text-sm transition-all border",
                  selectedTags.includes(tag)
                    ? 'bg-secondary/50 text-secondary-foreground border-secondary'
                    : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground border-transparent'
                )}
              >
                <span className="truncate">{tag}</span>
                <div className="flex items-center gap-2">
                  {selectedTags.includes(tag) && <Check className="w-3 h-3" />}
                  <span
                    onClick={(e) => handleDeleteTag(e, tag)}
                    className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all px-1"
                    title="Delete Global"
                  >
                    <X className="w-3 h-3" />
                  </span>
                </div>
              </motion.button>
            ))
          )}
        </div>
      </div>

      {/* Bottom Profile Area */}
      <div className="p-4 border-t border-border flex items-center gap-3 bg-muted/20">
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-secondary border border-border shadow-sm"></div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold text-foreground truncate">Home Studio</p>
          <p className="text-[10px] text-muted-foreground truncate">Pro Producer</p>
        </div>
      </div>
    </aside>
  )
}