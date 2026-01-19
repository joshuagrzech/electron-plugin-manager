import React, { useEffect } from 'react'
import { useYabridgeStore } from '../store/useYabridgeStore'

export function YabridgeSettings(): React.ReactElement {
  const {
    installed,
    version,
    paths,
    checkInstallation,
    addPath,
    removePath,
    sync,
    isSyncing,
    syncOutput
  } = useYabridgeStore()

  useEffect(() => {
    checkInstallation()
  }, [checkInstallation])

  const handleAddPath = async (): Promise<void> => {
    const result = await window.api.selectDirectory()
    if (result && result.length > 0) {
      addPath(result[0])
    }
  }

  if (!installed) {
    return (
      <div className="p-4 bg-red-900/20 border border-red-900 rounded-md text-red-200">
        <h3 className="font-bold">Yabridge not found</h3>
        <p className="text-sm">
          Please ensure yabridge and yabridgectl are installed and in your PATH.
        </p>
        <button
          onClick={checkInstallation}
          className="mt-2 px-3 py-1 bg-red-800 rounded hover:bg-red-700 text-sm"
        >
          Check Again
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6 text-gray-200">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-bold text-white">Yabridge Configuration</h3>
          <p className="text-sm text-gray-400">Version: {version || 'Unknown'}</p>
        </div>
        <button
          onClick={sync}
          disabled={isSyncing}
          className={`px-4 py-2 rounded font-bold text-white transition-colors ${
            isSyncing ? 'bg-gray-600 cursor-not-allowed' : 'bg-green-600 hover:bg-green-500'
          }`}
        >
          {isSyncing ? 'Syncing...' : 'Sync Plugins'}
        </button>
      </div>

      <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
        <div className="flex justify-between items-center mb-4">
          <h4 className="font-semibold text-gray-300">Monitored Paths</h4>
          <button
            onClick={handleAddPath}
            className="px-3 py-1 bg-blue-600 rounded text-sm hover:bg-blue-500"
          >
            + Add Path
          </button>
        </div>

        {paths.length === 0 ? (
          <p className="text-gray-500 italic text-sm">No paths configured.</p>
        ) : (
          <ul className="space-y-2">
            {paths.map((path) => (
              <li
                key={path}
                className="flex justify-between items-center bg-gray-900 p-2 rounded border border-gray-800 text-sm font-mono"
              >
                <span className="truncate mr-4">{path}</span>
                <button
                  onClick={() => removePath(path)}
                  className="text-red-400 hover:text-red-300 px-2"
                  title="Remove Path"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {syncOutput && (
        <div className="bg-black rounded-lg p-4 border border-gray-800 font-mono text-xs overflow-auto max-h-48 whitespace-pre-wrap">
          <h4 className="text-gray-500 mb-2 uppercase tracking-wider">Sync Output</h4>
          {syncOutput}
        </div>
      )}
    </div>
  )
}
