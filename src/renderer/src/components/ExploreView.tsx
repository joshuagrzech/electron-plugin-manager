import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Compass, Clock, TrendingDown, ChevronDown, ChevronRight } from 'lucide-react'
import { PluginWithLastUsed, VendorStats, Plugin } from '../../../shared/types'
import { ScrollArea } from './ui/scroll-area'
import { cn } from '../lib/utils'

export function ExploreView(): React.ReactElement {
  const [unusedPlugins, setUnusedPlugins] = useState<PluginWithLastUsed[]>([])
  const [vendorStats, setVendorStats] = useState<VendorStats[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedVendor, setSelectedVendor] = useState<string | null>(null)
  const [vendorPlugins, setVendorPlugins] = useState<Plugin[]>([])

  useEffect(() => {
    loadDiscoveryData()
  }, [])

  const loadDiscoveryData = async (): Promise<void> => {
    setIsLoading(true)
    try {
      const [unused, vendors] = await Promise.all([
        window.api.analytics.getUnusedPlugins(6),
        window.api.analytics.getVendorStats()
      ])
      setUnusedPlugins(unused)
      setVendorStats(vendors)
    } catch (error) {
      console.error('Failed to load discovery data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const loadVendorPlugins = async (vendor: string): Promise<void> => {
    try {
      const allPlugins = await window.api.getPlugins()
      const filtered = allPlugins.filter((p) => p.manufacturer === vendor)
      setVendorPlugins(filtered)
    } catch (error) {
      console.error('Failed to load vendor plugins:', error)
    }
  }

  const handleVendorClick = (vendor: string): void => {
    if (selectedVendor === vendor) {
      setSelectedVendor(null)
      setVendorPlugins([])
    } else {
      setSelectedVendor(vendor)
      loadVendorPlugins(vendor)
    }
  }

  const formatMonthsSinceUse = (months: number | null): string => {
    if (months === null) return 'Never used'
    if (months === 0) return 'Used this month'
    if (months === 1) return 'Not used in 1 month'
    return `Not used in ${months} months`
  }

  const getUsageBadgeColor = (sessionCount: number): string => {
    if (sessionCount >= 10) return 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
    if (sessionCount >= 5) return 'bg-amber-500/10 border-amber-500/30 text-amber-400'
    return 'bg-slate-500/10 border-slate-500/30 text-slate-400'
  }

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-slate-400 text-sm">Loading discovery data...</div>
      </div>
    )
  }

  return (
    <ScrollArea className="h-full">
      <div className="p-8 space-y-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center shadow-inner relative">
            <div className="absolute inset-0 bg-rose-400/20 blur-xl rounded-full opacity-50" />
            <Compass className="w-6 h-6 text-rose-400 relative z-10" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-100 tracking-tighter uppercase">
              <span className="text-rose-400">Explore</span> & Rediscover
            </h1>
            <p className="text-xs text-slate-500">
              Find forgotten plugins and browse your collection by vendor
            </p>
          </div>
        </div>

        {/* Unused Plugins Section */}
        <section className="bg-slate-900/30 backdrop-blur-sm border border-slate-800/50 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <TrendingDown className="w-5 h-5 text-rose-400" />
            <div>
              <h2 className="text-lg font-bold text-slate-100">Rediscover Forgotten Plugins</h2>
              <p className="text-xs text-slate-500">
                These plugins haven't been used in 6+ months
              </p>
            </div>
          </div>

          {unusedPlugins.length === 0 ? (
            <div className="py-12 text-center">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-sm text-emerald-400">
                All plugins recently used!
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {unusedPlugins.map((plugin) => (
                <motion.div
                  key={plugin.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-slate-950/50 border border-slate-800 rounded-lg p-4 hover:border-rose-400/30 hover:shadow-lg hover:shadow-rose-500/5 transition-all duration-200 group"
                >
                  {/* Plugin Header */}
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-slate-100 truncate group-hover:text-rose-400 transition-colors">
                        {plugin.name}
                      </h3>
                      <p className="text-xs text-slate-500 truncate">
                        {plugin.manufacturer || 'Unknown Manufacturer'}
                      </p>
                    </div>
                    <span className="ml-2 px-2 py-0.5 rounded text-[10px] font-bold bg-slate-900 border border-slate-800 text-slate-400 shrink-0">
                      {plugin.format}
                    </span>
                  </div>

                  {/* Last Used Badge */}
                  <div className="mt-3 flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-rose-400" />
                    <span className="text-xs font-medium text-rose-400">
                      {formatMonthsSinceUse(plugin.monthsSinceUse)}
                    </span>
                  </div>

                  {/* Category if available */}
                  {plugin.category && (
                    <div className="mt-2">
                      <span className="text-[10px] text-slate-600 font-medium uppercase tracking-wider">
                        {plugin.category}
                      </span>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </section>

        {/* Vendor Statistics Section */}
        <section className="bg-slate-900/30 backdrop-blur-sm border border-slate-800/50 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <Compass className="w-5 h-5 text-rose-400" />
            <div>
              <h2 className="text-lg font-bold text-slate-100">Explore by Vendor</h2>
              <p className="text-xs text-slate-500">
                Browse plugins grouped by manufacturer with usage statistics
              </p>
            </div>
          </div>

          {vendorStats.length === 0 ? (
            <div className="py-12 text-center">
              <div className="text-sm text-slate-500">No vendor data available</div>
            </div>
          ) : (
            <div className="space-y-2">
              {vendorStats.map((vendor) => (
                <div
                  key={vendor.vendor}
                  className="bg-slate-950/50 border border-slate-800 rounded-lg overflow-hidden"
                >
                  {/* Vendor Header (Clickable) */}
                  <button
                    onClick={() => handleVendorClick(vendor.vendor)}
                    className="w-full px-4 py-3 flex items-center justify-between hover:bg-slate-900/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        {selectedVendor === vendor.vendor ? (
                          <ChevronDown className="w-4 h-4 text-slate-400" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-slate-400" />
                        )}
                        <h3 className="font-bold text-slate-100 text-left">
                          {vendor.vendor}
                        </h3>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {/* Stats */}
                      <div className="flex items-center gap-4 text-xs">
                        <span className="text-slate-400">
                          <span className="font-bold text-slate-300">{vendor.pluginCount}</span>{' '}
                          {vendor.pluginCount === 1 ? 'plugin' : 'plugins'}
                        </span>
                        <span className="text-slate-400">•</span>
                        <span className="text-slate-400">
                          Used in{' '}
                          <span className="font-bold text-slate-300">{vendor.sessionCount}</span>{' '}
                          {vendor.sessionCount === 1 ? 'session' : 'sessions'}
                        </span>
                      </div>

                      {/* Usage Badge */}
                      <span
                        className={cn(
                          'px-2 py-1 rounded text-[10px] font-bold border',
                          getUsageBadgeColor(vendor.sessionCount)
                        )}
                      >
                        {vendor.sessionCount >= 10
                          ? 'High Usage'
                          : vendor.sessionCount >= 5
                            ? 'Medium Usage'
                            : 'Low Usage'}
                      </span>
                    </div>
                  </button>

                  {/* Vendor Plugins (Expandable) */}
                  {selectedVendor === vendor.vendor && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="border-t border-slate-800"
                    >
                      <div className="p-4 bg-slate-950/30">
                        {vendorPlugins.length === 0 ? (
                          <div className="text-xs text-slate-500 text-center py-4">
                            Loading plugins...
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                            {vendorPlugins.map((plugin) => (
                              <div
                                key={plugin.id}
                                className="bg-slate-900/50 border border-slate-800/50 rounded-lg p-3 hover:border-rose-400/30 transition-colors"
                              >
                                <div className="flex items-start justify-between">
                                  <div className="flex-1 min-w-0">
                                    <h4 className="text-sm font-semibold text-slate-200 truncate">
                                      {plugin.name}
                                    </h4>
                                    {plugin.category && (
                                      <p className="text-[10px] text-slate-600 uppercase tracking-wider mt-0.5">
                                        {plugin.category}
                                      </p>
                                    )}
                                  </div>
                                  <span className="ml-2 px-1.5 py-0.5 rounded text-[9px] font-bold bg-slate-950 border border-slate-800 text-slate-500 shrink-0">
                                    {plugin.format}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </ScrollArea>
  )
}
