import React, { useEffect } from 'react'
import { usePresetStore } from '../store/usePresetStore'

interface PresetListProps {
  pluginId: string
}

export function PresetList({ pluginId }: PresetListProps): React.ReactElement {
  const { presets, loadPresets, isScanning, scanPresets } = usePresetStore()

  useEffect(() => {
    loadPresets(pluginId)
  }, [pluginId, loadPresets])

  const handleScan = async () => {
    // @ts-ignore
    const result = await window.api.selectDirectory()
    if (result && result.length > 0) {
      await scanPresets(pluginId, result)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider">Presets ({presets.length})</h4>
        <button 
          onClick={handleScan}
          disabled={isScanning}
          className="text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 px-2 py-1 rounded border border-gray-700 transition-colors"
        >
          {isScanning ? (
            <span className="flex items-center gap-1">
              <svg className="animate-spin h-3 w-3" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Scanning...
            </span>
          ) : 'Scan Folder'}
        </button>
      </div>

      <div className="space-y-2 max-h-[500px] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-800 pb-10">
        {presets.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-600">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-10 h-10 mb-2 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            <p className="italic text-sm">No presets found.</p>
            <p className="text-xs mt-1">Scan a folder to begin.</p>
          </div>
        ) : (
          presets.map(preset => (
            <div key={preset.id} className="bg-gray-800/30 border border-gray-800/50 rounded-lg p-3 hover:border-blue-900/50 hover:bg-gray-800/50 transition-all group cursor-default">
              <div className="flex justify-between items-start mb-1 gap-2">
                <h5 className="text-sm font-bold text-gray-200 truncate flex-1">{preset.name}</h5>
                <span className="shrink-0 text-[9px] text-gray-500 font-mono uppercase bg-gray-900/80 px-1.5 py-0.5 rounded border border-gray-800">{preset.category || 'N/A'}</span>
              </div>
              {preset.author && <p className="text-[10px] text-gray-500 mb-2">by {preset.author}</p>}
              <div className="flex justify-between items-center mt-2">
                <div className="text-yellow-600 text-[10px] flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className={i < (preset.rating || 0) ? 'opacity-100' : 'opacity-20'}>★</span>
                  ))}
                </div>
                <div className="flex gap-1 overflow-hidden">
                  {(preset.tags || []).slice(0, 2).map(tag => (
                    <span key={tag} className="text-[9px] bg-blue-900/20 text-blue-400 px-1.5 py-0.5 rounded border border-blue-800/20 whitespace-nowrap">{tag}</span>
                  ))}
                  {(preset.tags || []).length > 2 && (
                    <span className="text-[9px] text-gray-600">+{(preset.tags || []).length - 2}</span>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
