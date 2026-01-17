export function Sidebar(): JSX.Element {
  return (
    <aside className="w-64 bg-charcoal border-r border-gray-800 flex flex-col h-full text-white">
      <div className="p-4 border-b border-gray-800">
        <h1 className="text-xl font-bold text-electric-blue tracking-wider">STUDIO<span className="text-white">PRO</span></h1>
      </div>
      <nav className="flex-1 p-2 space-y-1">
        <div className="px-2 py-2 text-sm font-medium text-gray-300 hover:bg-gray-800 hover:text-white rounded-md cursor-pointer">
          All Plugins
        </div>
        <div className="px-2 py-2 text-sm font-medium text-gray-400 hover:bg-gray-800 hover:text-white rounded-md cursor-pointer">
          Favorites
        </div>
      </nav>
      <div className="p-4 border-t border-gray-800 text-xs text-gray-500">
        v1.0.0
      </div>
    </aside>
  );
}
