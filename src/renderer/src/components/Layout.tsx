import React from 'react'
import { Sidebar } from './Sidebar'
import { CommandPalette } from './CommandPalette'

interface LayoutProps {
  children: React.ReactNode
}

export function Layout({ children }: LayoutProps): React.ReactElement {
  return (
    <div className="flex h-screen w-full bg-background text-foreground overflow-hidden font-sans selection:bg-cyan-400 selection:text-black">
      <CommandPalette />
      {/* Background with Glass Morphism */}
      <div className="absolute inset-0 bg-background/80 backdrop-blur-3xl -z-10" />
      
      {/* Main Content Wrapper */}
      <div className="flex h-full w-full z-0 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2">
        <Sidebar />
        <main className="flex-1 flex flex-col min-w-0 bg-background/50 relative backdrop-blur-sm border-l border-border/10 shadow-2xl">
          {/* Subtle Texture Overlay */}
          <div className="absolute inset-0 bg-[url('../assets/wavy-lines.svg')] bg-cover opacity-[0.03] pointer-events-none mix-blend-overlay"></div>
          
          {/* Content Area */}
          <div className="relative z-10 flex-1 flex flex-col h-full overflow-hidden">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}