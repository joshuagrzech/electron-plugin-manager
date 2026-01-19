import React from 'react'
import { Sidebar } from './Sidebar'
import { CommandPalette } from './CommandPalette'
import { AnimatePresence, motion } from 'framer-motion'
import { useAppStore } from '../store/useAppStore'

interface MainLayoutProps {
  children: React.ReactNode
}

export function MainLayout({ children }: MainLayoutProps): React.ReactElement {
  const { activeMode } = useAppStore()

  return (
    <div className="flex h-screen w-full bg-slate-950 text-slate-50 overflow-hidden font-sans selection:bg-cyan-400 selection:text-slate-950">
      <CommandPalette />

      {/* Background Layers */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Subtle Ambient Glow */}
        <div className="absolute -top-[20%] -left-[10%] w-[70%] h-[70%] bg-cyan-500/5 blur-[120px] rounded-full" />
        <div className="absolute -bottom-[20%] -right-[10%] w-[60%] h-[60%] bg-purple-500/5 blur-[120px] rounded-full" />

        {/* Texture Overlay */}
        <div className="absolute inset-0 bg-[url('../assets/wavy-lines.svg')] bg-cover opacity-[0.02] mix-blend-overlay" />
      </div>

      {/* Main Layout Grid */}
      <div className="flex h-full w-full z-10">
        <Sidebar />

        <main className="flex-1 flex flex-col min-w-0 relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeMode}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="flex-1 flex flex-col h-full overflow-hidden"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}
