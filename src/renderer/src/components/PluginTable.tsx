import { Plugin } from '../../../shared/types';

interface PluginTableProps {
  plugins: Plugin[];
}

export function PluginTable({ plugins }: PluginTableProps): JSX.Element {
  return (
    <div className="flex-1 overflow-auto p-6">
      <div className="bg-gray-900 rounded-lg border border-gray-800 shadow-xl overflow-hidden">
        <table className="min-w-full divide-y divide-gray-800">
          <thead className="bg-gray-800">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Name</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Format</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Manufacturer</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Version</th>
            </tr>
          </thead>
          <tbody className="bg-gray-900 divide-y divide-gray-800">
            {plugins.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 italic text-center">
                  No plugins found. Click 'Scan Plugins' to start.
                </td>
              </tr>
            ) : (
              plugins.map((plugin) => (
                <tr key={plugin.id} className="hover:bg-gray-800/50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-200 font-medium">{plugin.name}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                      ${plugin.format === 'VST3' ? 'bg-blue-900 text-blue-200' : 
                        plugin.format === 'VST2' ? 'bg-green-900 text-green-200' : 
                        'bg-gray-700 text-gray-200'}`}>
                      {plugin.format}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">{plugin.manufacturer || '-'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400 font-mono">{plugin.version || '-'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
