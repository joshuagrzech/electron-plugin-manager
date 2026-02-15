import React, { useMemo } from 'react'
import { motion } from 'framer-motion'
import { Plugin } from '../../../shared/types'
import { Star, MoreHorizontal } from 'lucide-react'
import { cn } from '../lib/utils'
import { useActiveSessionStore } from '../store/useActiveSessionStore'
import { useAppStore } from '../store/useAppStore'
import { useToast } from '../components/ui/use-toast'

interface PluginCardProps {
  plugin: Plugin
  onClick?: () => void
}

export const PluginCard: React.FC<PluginCardProps> = ({ plugin, onClick }) => {
  const { activeSession, addPluginToSession } = useActiveSessionStore()
  const { activeMode } = useAppStore()
  const { toast } = useToast()

  // Check if this plugin is in the active session
  const isInActiveSession = useMemo(() => {
    if (!activeSession || !activeSession.plugins) return false
    return activeSession.plugins.some((p) => p.id === plugin.id)
  }, [activeSession, plugin.id])

  const handleClick = async (): Promise<void> => {
    // Call original onClick (opens detail drawer)
    if (onClick) {
      onClick()
    }

    // Auto-add to active session if in Make a Sound mode
    if (activeSession && activeMode === 'make-sound' && !isInActiveSession) {
      try {
        await addPluginToSession(plugin.id)
        toast({
          title: 'Added to session',
          description: `${plugin.name} added to active session`
        })
      } catch (error) {
        console.error('Failed to add plugin to session:', error)
      }
    }
  }

  return (
    <motion.div
      layoutId={`plugin-${plugin.id}`}
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      onClick={handleClick}
      className="group relative bg-slate-900 border border-slate-800 rounded-xl overflow-hidden cursor-pointer shadow-lg hover:shadow-cyan-500/10 hover:border-slate-700 transition-all duration-300 h-[280px] w-[280px] shrink-0 flex flex-col"
    >
      {/* Background Gradient / Glow */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-800/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      {/* Logo Placeholder Area */}
      <div className="h-32 bg-slate-950/50 flex items-center justify-center relative overflow-hidden">
        {/* Abstract background pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-800 via-slate-950 to-slate-950 opacity-50" />

        {/* Icon Placeholder */}
        <div className="relative z-10 w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform duration-300">
          <span className="text-2xl font-bold text-slate-700 group-hover:text-cyan-400 transition-colors">
            {plugin.name.substring(0, 2).toUpperCase()}
          </span>
        </div>

        {/* In Session Indicator */}
        {isInActiveSession && (
          <div
            className="absolute top-2 left-2 w-2 h-2 bg-green-500 rounded-full shadow-lg shadow-green-500/50 animate-pulse"
            title="Used in current session"
          />
        )}

        {/* Format Badge */}
        <div className="absolute top-2 right-2 px-2 py-0.5 rounded text-[10px] font-bold bg-slate-900/80 border border-slate-800 text-slate-400 backdrop-blur-sm">
          {plugin.format}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1 relative z-10">
        <div className="flex justify-between items-start mb-1">
          <h3 className="font-bold text-slate-100 truncate pr-2 group-hover:text-cyan-400 transition-colors">
            {plugin.name}
          </h3>
          {plugin.is_favorite && <Star className="w-3 h-3 text-amber-400 fill-amber-400" />}
        </div>

        <p className="text-xs text-slate-500 font-medium mb-4 truncate">
          {plugin.manufacturer || 'Unknown Manufacturer'}
        </p>

        {/* Tags */}
        <div className="flex-1">
          <div className="flex flex-wrap gap-1.5 max-h-12 overflow-hidden">
            {(plugin.tags || []).slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="px-1.5 py-0.5 rounded text-[10px] bg-slate-800 text-slate-400 border border-slate-700/50"
              >
                #{tag}
              </span>
            ))}
            {(plugin.tags || []).length > 3 && (
              <span className="px-1.5 py-0.5 rounded text-[10px] text-slate-600">
                +{plugin.tags!.length - 3}
              </span>
            )}
          </div>
        </div>

        {/* Footer Actions (Reveal on hover) */}
        <div className="mt-auto pt-4 flex items-center justify-between border-t border-slate-800/50 opacity-60 group-hover:opacity-100 transition-opacity">
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={cn(
                  'w-3 h-3 transition-colors',
                  (plugin.rating || 0) >= star
                    ? 'text-amber-400/50 group-hover:text-amber-400 fill-amber-400/20 group-hover:fill-amber-400'
                    : 'text-slate-800'
                )}
              />
            ))}
          </div>
          <button className="p-1 hover:bg-slate-800 rounded transition-colors text-slate-500 hover:text-slate-200">
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  )
}
