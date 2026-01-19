import React from 'react'

const ThemeShowcase: React.FC = () => {
  return (
    <div className="p-8 bg-slate-950 text-white min-h-screen">
      <h1 className="text-3xl font-bold mb-8 text-cyan-400">Glass Rack Theme Showcase</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <section className="p-6 bg-slate-900 rounded-lg border border-slate-800">
          <h2 className="text-xl font-semibold mb-4 text-slate-200">Base Colors</h2>
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-slate-950 border border-slate-800 rounded"></div>
              <span>Slate 950 (Background)</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-slate-900 border border-slate-800 rounded"></div>
              <span>Slate 900 (Panels)</span>
            </div>
          </div>
        </section>

        <section className="p-6 bg-slate-900 rounded-lg border border-slate-800">
          <h2 className="text-xl font-semibold mb-4 text-cyan-400">Accent</h2>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-cyan-400 rounded shadow-[0_0_15px_rgba(34,211,238,0.5)]"></div>
            <span>Cyan 400 (Active/Focus)</span>
          </div>
        </section>

        <section className="p-6 bg-slate-900 rounded-lg border border-slate-800">
          <h2 className="text-xl font-semibold mb-4">Functional Colors</h2>
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-400 rounded"></div>
              <span>Amber 400 (Warning/Metric)</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-400 rounded"></div>
              <span>Emerald 400 (Success/Metric)</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-rose-400 rounded"></div>
              <span>Rose 400 (Error/Metric)</span>
            </div>
          </div>
        </section>
      </div>

      <div className="mt-12 p-8 bg-slate-900 rounded-xl border border-slate-800 relative overflow-hidden">
        <div className="absolute inset-0 bg-cyan-400/5 pointer-events-none"></div>
        <h2 className="text-2xl font-bold mb-4">Sample Component (&quot;The Glass Rack&quot;)</h2>
        <p className="text-slate-400 mb-6">
          This panel demonstrates the combined aesthetic of Slate backgrounds with subtle Cyan
          accents and semi-transparent overlays.
        </p>
        <button className="px-6 py-2 bg-cyan-400 text-slate-950 font-bold rounded hover:bg-cyan-300 transition-colors">
          Action Button
        </button>
      </div>
    </div>
  )
}

export default ThemeShowcase
