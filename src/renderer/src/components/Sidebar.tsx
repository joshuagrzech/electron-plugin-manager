import React from 'react'
import { usePluginStore } from '../store/usePluginStore'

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
    <aside className="w-64 bg-gray-950 border-r border-gray-800 flex flex-col z-20 shadow-xl overflow-hidden">
      {/* Logo Area */}
      <div className="p-6 flex items-center gap-3">
        <div className="p-2 rounded-lg bg-gray-800/50 border border-gray-700/50 shadow-inner">
          <img src="../assets/electron.svg" alt="Logo" className="w-6 h-6 opacity-90" />
        </div>
        <h1 className="font-bold text-white tracking-tight">Plugin Manager</h1>
      </div>

      {/* Navigation */}
      <nav className="px-4 mb-8">
        <div className="space-y-1">
          <button
            onClick={() => setCurrentView('plugins')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all group ${
              currentView === 'plugins'
                ? 'bg-electric-blue/10 text-electric-blue shadow-[0_0_15px_rgba(56,189,248,0.15)]'
                : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/50'
            }`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
              />
            </svg>
            <span className="text-sm font-medium">Library</span>
          </button>

          <button
            onClick={() => setCurrentView('presets')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all group ${
              currentView === 'presets'
                ? 'bg-electric-blue/10 text-electric-blue shadow-[0_0_15px_rgba(56,189,248,0.15)]'
                : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/50'
            }`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
              />
            </svg>
            <span className="text-sm font-medium">Presets</span>
          </button>

          {isLinux && (
            <button
              onClick={() => setSettingsOpen(true)}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-gray-400 hover:text-gray-200 hover:bg-gray-800/50 transition-all group"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
              <span className="text-sm font-medium">Settings</span>
            </button>
          )}
        </div>
      </nav>

      {/* Categories Section */}
      <div className="px-4 mb-6">
        <div className="flex items-center justify-between mb-3 px-2">
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest">Categories</h3>
          {selectedCategories.length > 0 && (
            <button
              onClick={clearCategoryFilters}
              className="text-[10px] text-electric-blue hover:underline"
            >
              Clear
            </button>
          )}
        </div>
        <div className="space-y-1">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => toggleCategoryFilter(cat)}
              className={`w-full flex items-center justify-between px-3 py-1.5 rounded-md text-sm transition-all ${
                selectedCategories.includes(cat)
                  ? 'bg-purple-600/20 text-purple-300 border border-purple-600/30'
                  : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200 border border-transparent'
              }`}
            >
              <span className="truncate">{cat}</span>
              {selectedCategories.includes(cat) && <span className="text-xs">✓</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Tags Section */}
      <div className="flex-1 px-4 flex flex-col min-h-0">
        <div className="flex items-center justify-between mb-3 px-2">
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest">Tags</h3>
          {selectedTags.length > 0 && (
            <button
              onClick={clearTagFilters}
              className="text-[10px] text-electric-blue hover:underline"
            >
              Clear
            </button>
          )}
        </div>
        <div className="flex-1 overflow-y-auto space-y-1 pb-6 scrollbar-thin scrollbar-thumb-gray-800">
          {allTags.length === 0 ? (
            <p className="px-3 text-xs text-gray-600 italic">No tags yet</p>
          ) : (
            allTags.map((tag) => (
              <button
                key={tag}
                onClick={() => toggleTagFilter(tag)}
                className={`w-full group flex items-center justify-between px-3 py-1.5 rounded-md text-sm transition-all ${
                  selectedTags.includes(tag)
                    ? 'bg-blue-600/20 text-blue-300 border border-blue-600/30'
                    : 'text-gray-400 hover:bg-gray-800/50 hover:text-gray-200 border border-transparent'
                }`}
              >
                <span className="truncate">{tag}</span>
                <div className="flex items-center gap-2">
                  {selectedTags.includes(tag) && <span className="text-xs">✓</span>}
                  <span
                    onClick={(e) => handleDeleteTag(e, tag)}
                    className="opacity-0 group-hover:opacity-100 text-gray-600 hover:text-red-500 transition-all px-1"
                    title="Delete Global"
                  >
                    ✕
                  </span>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Bottom Profile Area */}
      <div className="p-4 border-t border-gray-800 flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-electric-blue to-purple-600 border border-gray-700 shadow-lg"></div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold text-white truncate">Home Studio</p>
          <p className="text-[10px] text-gray-500 truncate">Pro Producer</p>
        </div>
      </div>
    </aside>
  )
}
