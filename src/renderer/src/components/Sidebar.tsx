import React from 'react';
import { usePluginStore } from '../store/usePluginStore';

export function Sidebar(): React.ReactElement {
  const { setSettingsOpen } = usePluginStore();
  const isLinux = window.api.platform === 'linux';

  return (
    <aside className="w-20 bg-gray-900 border-r border-gray-800 flex flex-col items-center py-6 z-20 shadow-xl">
      <div className="mb-8 p-3 rounded-xl bg-gray-800/50 border border-gray-700/50 shadow-inner">
        <img src="../assets/electron.svg" alt="Logo" className="w-8 h-8 opacity-90 hover:opacity-100 transition-opacity duration-300" />
      </div>
      
      <nav className="flex-1 w-full flex flex-col gap-4 px-2">
        <button className="p-3 rounded-lg bg-electric-blue/10 text-electric-blue shadow-[0_0_15px_rgba(56,189,248,0.15)] transition-all hover:bg-electric-blue/20 group relative">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
          </svg>
          <span className="absolute left-16 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap border border-gray-700 pointer-events-none">Library</span>
        </button>
        
        {isLinux && (
        <button 
          onClick={() => setSettingsOpen(true)}
          className="p-3 rounded-lg text-gray-500 hover:text-gray-300 hover:bg-gray-800/50 transition-all group relative"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span className="absolute left-16 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap border border-gray-700 pointer-events-none">Settings</span>
        </button>
        )}
      </nav>
      
      <div className="mb-4">
        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-electric-blue to-purple-600 border-2 border-gray-800 shadow-lg"></div>
      </div>
    </aside>
  )
}
