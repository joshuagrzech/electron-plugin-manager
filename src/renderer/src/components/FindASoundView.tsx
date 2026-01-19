import React from 'react'
import { PresetBrowser } from './PresetBrowser'
import { usePresetStore } from '../store/usePresetStore'

export function FindASoundView(): React.ReactElement {
  const { scanAllPresets, isScanning } = usePresetStore()

  return (
    <div className="h-full flex flex-col">
      <header className="px-8 py-6 border-b border-slate-800 bg-slate-900/50 flex justify-between items-center backdrop-blur-md sticky top-0 z-20">
        <h2 className="text-xl font-black text-slate-100 tracking-tighter uppercase">
          Presets <span className="text-cyan-400">Browser</span>
        </h2>
        <div className="flex items-center gap-4">
          <button
            onClick={scanAllPresets}
            disabled={isScanning}
            className={`px-4 py-2 text-slate-950 text-xs font-black uppercase tracking-widest rounded-lg shadow-sm transition-all duration-200 active:scale-95 ${
              isScanning
                ? 'bg-slate-800 cursor-not-allowed opacity-75'
                : 'bg-cyan-400 hover:bg-cyan-300 hover:shadow-cyan-400/20'
            }`}
          >
            Scan All Presets
          </button>
        </div>
      </header>
      <PresetBrowser />
    </div>
  )
}
