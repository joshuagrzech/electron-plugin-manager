import React from 'react'
import { motion } from 'framer-motion'
import { Search, Library, Settings, Tag, Check, ShieldCheck, Activity } from 'lucide-react'
import { usePluginStore } from '../store/usePluginStore'
import { useAppStore, AppMode } from '../store/useAppStore'
import { cn } from '../lib/utils'

export function Sidebar(): React.ReactElement {
  const {
    setSettingsOpen,
    allTags,
    selectedTags,
    toggleTagFilter,
    clearTagFilters,
    currentView,
    setCurrentView
  } = usePluginStore()
  
  const { activeMode, setActiveMode } = useAppStore()
  
  const isLinux = window.api.platform === 'linux'

  const modes = [
    { id: 'find-sound' as AppMode, label: 'Find a Sound', icon: Search, color: 'text-cyan-400' },
    { id: 'maintenance' as AppMode, label: 'Maintenance', icon: Activity, color: 'text-amber-400' },
  ]

  return (
    <aside className="w-72 bg-slate-900/40 backdrop-blur-xl border-r border-slate-800/50 flex flex-col z-20 shadow-2xl overflow-hidden relative">
      {/* Glossy Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent pointer-events-none h-px w-full" />

      {/* Logo Area */}
      <div className="p-8 flex items-center gap-4">
        <div className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center shadow-inner relative group">
          <div className="absolute inset-0 bg-cyan-400/20 blur-md rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
          <img
            src="../assets/electron.svg"
            alt="Logo"
            className="w-6 h-6 opacity-90 relative z-10"
          />
        </div>
        <div>
          <h1 className="font-bold text-slate-100 tracking-tight leading-none mb-1">PLUGIN</h1>
          <p className="text-[10px] font-black text-cyan-400 tracking-[0.2em] uppercase">
            Assistant
          </p>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="px-4 mb-10">
        <div className="bg-slate-950/50 p-1 rounded-xl border border-slate-800/50 space-y-1">
          {modes.map((mode) => (
            <button
              key={mode.id}
              onClick={() => setActiveMode(mode.id)}
              className={cn(
                'w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all relative group',
                activeMode === mode.id ? 'text-white' : 'text-slate-400 hover:text-slate-200'
              )}
            >
              {activeMode === mode.id && (
                <motion.div
                  layoutId="active-mode-pill"
                  className="absolute inset-0 bg-slate-800 border border-slate-700/50 rounded-lg shadow-sm"
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                />
              )}
              <mode.icon
                className={cn(
                  'w-4 h-4 relative z-10',
                  activeMode === mode.id ? mode.color : 'opacity-50 group-hover:opacity-100'
                )}
              />
              <span className="relative z-10">{mode.label}</span>
              {activeMode === mode.id && (
                <motion.div
                  layoutId="active-dot"
                  className={cn(
                    'absolute right-4 w-1.5 h-1.5 rounded-full blur-[2px] z-10',
                    mode.id === 'find-sound' ? 'bg-cyan-400' : 'bg-amber-400'
                  )}
                />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Sub-Navigation (Creative/Technical context) */}
      <nav className="px-6 flex-1 overflow-y-auto space-y-8 pb-8 custom-scrollbar">
        {activeMode === 'find-sound' ? (
          <div>
            <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4 px-2">
              <Library className="w-3 h-3" />
              Library Views
            </div>
            <div className="space-y-1">
              <button
                onClick={() => setCurrentView('plugins')}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors',
                  currentView === 'plugins'
                    ? 'bg-cyan-400/10 text-cyan-400'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                )}
              >
                Plugins
              </button>
              <button
                onClick={() => setCurrentView('presets')}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors',
                  currentView === 'presets'
                    ? 'bg-cyan-400/10 text-cyan-400'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                )}
              >
                Presets
              </button>
            </div>

            <div className="mt-8">
              <div className="flex items-center justify-between mb-4 px-2">
                <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                  <Tag className="w-3 h-3" />
                  Smart Tags
                </div>
                {selectedTags.length > 0 && (
                  <button
                    onClick={clearTagFilters}
                    className="text-[10px] text-cyan-400 hover:underline"
                  >
                    Clear
                  </button>
                )}
              </div>
              <div className="space-y-1">
                {allTags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => toggleTagFilter(tag)}
                    className={cn(
                      'w-full flex items-center justify-between px-3 py-1.5 rounded-md text-xs transition-all',
                      selectedTags.includes(tag)
                        ? 'bg-slate-800 text-cyan-400 border-slate-700'
                        : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/30'
                    )}
                  >
                    <span>#{tag}</span>
                    {selectedTags.includes(tag) && <Check className="w-3 h-3" />}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4 px-2">
              <ShieldCheck className="w-3 h-3" />
              System Health
            </div>
            <div className="space-y-1">
              <button className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm text-slate-400 hover:text-slate-200 hover:bg-slate-800/50">
                Update Manager
              </button>
              <button className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm text-slate-400 hover:text-slate-200 hover:bg-slate-800/50">
                Scan Settings
              </button>
              {isLinux && (
                <button
                  onClick={() => setSettingsOpen(true)}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm text-slate-400 hover:text-slate-200 hover:bg-slate-800/50"
                >
                  <Settings className="w-4 h-4 opacity-50" />
                  Global Settings
                </button>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Profile Area */}
      <div className="p-6 border-t border-slate-800/50 bg-slate-950/30 backdrop-blur-md">
        <div className="flex items-center gap-3 p-2 rounded-xl bg-slate-900/50 border border-slate-800/50">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-tr from-slate-800 to-slate-700 border border-slate-600/30 flex items-center justify-center font-bold text-slate-400 shadow-lg">
            HS
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-slate-200 truncate uppercase tracking-wider">
              Home Studio
            </p>
            <p className="text-[9px] font-bold text-cyan-400/70 truncate uppercase tracking-tighter">
              System Ready
            </p>
          </div>
        </div>
      </div>
    </aside>
  )
}
