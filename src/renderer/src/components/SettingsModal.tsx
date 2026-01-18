import React from 'react'
import { usePluginStore } from '../store/usePluginStore'
import { YabridgeSettings } from './YabridgeSettings'

export function SettingsModal(): React.ReactElement | null {
  const { isSettingsOpen, setSettingsOpen } = usePluginStore()

  if (!isSettingsOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-gray-900 border border-gray-700 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-auto">
        <div className="flex justify-between items-center p-6 border-b border-gray-800">
          <h2 className="text-xl font-bold text-white">Settings</h2>
          <button 
            onClick={() => setSettingsOpen(false)}
            className="text-gray-400 hover:text-white"
          >
            ✕
          </button>
        </div>
        <div className="p-6">
          <YabridgeSettings />
        </div>
      </div>
    </div>
  )
}
