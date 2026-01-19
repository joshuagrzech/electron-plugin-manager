import React, { useEffect } from 'react'
import { StatusCard } from './StatusCard'
import { Plug, Zap, AlertCircle, RefreshCw, Database } from 'lucide-react'
import { usePluginStore } from '../store/usePluginStore'
import { useMaintenanceStore } from '../store/useMaintenanceStore'
import { useYabridgeStore } from '../store/useYabridgeStore'
import { ScrollArea } from './ui/scroll-area'
import { Button } from './ui/button'

export const MaintenanceView: React.FC = () => {
  const { plugins, startScan, isScanning } = usePluginStore()
  const { diskUsage, brokenPaths, lastSyncTimestamp, loadMetrics, formatBytes, formatTimestamp, isLoading } = useMaintenanceStore()
  const { sync: yabridgeSync, isSyncing } = useYabridgeStore()

  useEffect(() => {
    loadMetrics()
  }, [loadMetrics])

  // Real metrics
  const stats = [
    {
      label: 'Total Plugins',
      metric: plugins.length,
      icon: Plug,
      color: 'cyan' as const,
      subLabel: 'Indexed in database'
    },
    {
      label: 'Disk Usage',
      metric: formatBytes(diskUsage),
      icon: Database,
      color: 'cyan' as const,
      subLabel: 'Total plugin size'
    },
    {
      label: 'Issues Found',
      metric: brokenPaths.count,
      icon: AlertCircle,
      color: brokenPaths.count > 0 ? ('rose' as const) : ('emerald' as const),
      subLabel: brokenPaths.count > 0 ? `${brokenPaths.count} broken paths` : 'All paths valid'
    },
    {
      label: 'Yabridge Sync',
      metric: formatTimestamp(lastSyncTimestamp),
      icon: RefreshCw,
      color: 'cyan' as const,
      subLabel: 'Last sync date'
    }
  ]

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-slate-950/50">
      <header className="px-8 py-10 border-b border-slate-800/50 bg-slate-900/20 backdrop-blur-md">
        <div className="flex flex-col gap-1 mb-8">
          <h2 className="text-3xl font-black text-slate-100 tracking-tighter uppercase">
            Maintenance <span className="text-amber-400">Dashboard</span>
          </h2>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-[0.2em]">
            Technical Operations & System Health
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat) => (
            <StatusCard key={stat.label} {...stat} />
          ))}
        </div>
      </header>

      <main className="flex-1 p-8 grid grid-cols-1 lg:grid-cols-2 gap-8 overflow-hidden">
        {/* Quick Actions Section */}
        <section className="flex flex-col min-h-0 bg-slate-900/30 rounded-2xl border border-slate-800/50 overflow-hidden">
          <div className="p-5 border-b border-slate-800/50 flex items-center gap-2">
            <Zap className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
              Quick Actions
            </h3>
          </div>
          <div className="p-5 space-y-4">
            <Button
              onClick={async () => {
                await startScan()
                await loadMetrics()
              }}
              disabled={isScanning || isLoading}
              className="w-full"
            >
              {isScanning ? 'Scanning...' : 'Rescan Plugins'}
            </Button>
            <Button
              onClick={async () => {
                await yabridgeSync()
                await loadMetrics()
              }}
              disabled={isSyncing || isLoading}
              className="w-full"
            >
              {isSyncing ? 'Syncing...' : 'Sync Yabridge'}
            </Button>
          </div>
        </section>

        {/* Broken Paths Section */}
        <section className="flex flex-col min-h-0 bg-slate-900/30 rounded-2xl border border-slate-800/50 overflow-hidden">
          <div className="p-5 border-b border-slate-800/50 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400" />
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
              Broken Paths
            </h3>
          </div>
          <ScrollArea className="flex-1 p-5">
            {brokenPaths.count === 0 ? (
              <p className="text-sm text-slate-500">No issues detected</p>
            ) : (
              <div className="space-y-2">
                {brokenPaths.plugins.map((plugin) => (
                  <div
                    key={plugin.id}
                    className="p-3 rounded-lg bg-slate-950/50 border border-slate-800/50"
                  >
                    <p className="text-sm font-bold text-slate-200">{plugin.name}</p>
                    <p className="text-xs text-slate-500 font-mono truncate">{plugin.path}</p>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </section>
      </main>
    </div>
  )
}
