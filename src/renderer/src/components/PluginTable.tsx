import React from 'react'
import { Plugin } from '../../../shared/types'
import { usePluginStore } from '../store/usePluginStore'

interface PluginTableProps {
  plugins: Plugin[]
}

export function PluginTable({ plugins }: PluginTableProps): React.ReactElement {
  const { selectedPluginId, setSelectedPluginId } = usePluginStore()

  return (
    <div className="flex-1 overflow-auto p-6">
      <div className="bg-gray-900 rounded-lg border border-gray-800 shadow-xl overflow-hidden">
        <table className="min-w-full divide-y divide-gray-800 relative">
          <thead className="bg-gray-800 sticky top-0 z-10 shadow-sm">
            <tr>
              <th scope="col" className="w-10 px-4 py-3 bg-gray-800 text-left"></th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider bg-gray-800"
              >
                Name
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider bg-gray-800"
              >
                Rating
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider bg-gray-800"
              >
                Category
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider bg-gray-800"
              >
                Format
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider bg-gray-800"
              >
                Tags
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider bg-gray-800"
              >
                Manufacturer
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider bg-gray-800"
              >
                Version
              </th>
            </tr>
          </thead>
          <tbody className="bg-gray-900 divide-y divide-gray-800">
            {plugins.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 italic text-center"
                >
                  No plugins found. Click &apos;Scan Plugins&apos; to start.
                </td>
              </tr>
            ) : (
              plugins.map((plugin) => (
                <tr
                  key={plugin.id}
                  onClick={() => setSelectedPluginId(plugin.id)}
                  className={`cursor-pointer transition-colors ${
                    selectedPluginId === plugin.id
                      ? 'bg-blue-900/30 hover:bg-blue-900/40'
                      : 'hover:bg-gray-800/50'
                  }`}
                >
                  <td className="px-4 py-4 whitespace-nowrap text-center">
                    {plugin.is_favorite ? (
                      <span className="text-red-500" title="Favorite">
                        ❤️
                      </span>
                    ) : null}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-200 font-medium">
                    {plugin.name}
                    {plugin.is_bridged && (
                      <span
                        className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-purple-900/50 text-purple-200 border border-purple-800"
                        title="Bridged Plugin"
                      >
                        WINE
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-yellow-500">
                    <span className="opacity-80">
                      {'★'.repeat(plugin.rating || 0)}
                      <span className="opacity-20">{'★'.repeat(5 - (plugin.rating || 0))}</span>
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                    <span className="px-2 py-0.5 bg-gray-800 border border-gray-700 rounded text-xs text-gray-300">
                      {plugin.category || 'Unknown'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full
                      ${
                        plugin.format === 'VST3'
                          ? 'bg-blue-900 text-blue-200'
                          : plugin.format === 'VST2'
                            ? 'bg-green-900 text-green-200'
                            : 'bg-gray-700 text-gray-200'
                      }`}
                    >
                      {plugin.format}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex gap-1 max-w-[150px] overflow-hidden">
                      {(plugin.tags || []).slice(0, 2).map((tag) => (
                        <span
                          key={tag}
                          className="px-1.5 py-0.5 bg-blue-900/20 text-blue-400 border border-blue-800/30 rounded text-[10px] whitespace-nowrap"
                        >
                          {tag}
                        </span>
                      ))}
                      {(plugin.tags || []).length > 2 && (
                        <span className="text-[10px] text-gray-600">
                          +{(plugin.tags || []).length - 2}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                    {plugin.manufacturer || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400 font-mono">
                    {plugin.version || '-'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
