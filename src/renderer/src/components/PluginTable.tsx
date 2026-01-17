export function PluginTable(): JSX.Element {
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
             {/* Rows will go here */}
             <tr>
               <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 italic">No plugins found.</td>
               <td></td>
               <td></td>
               <td></td>
             </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
