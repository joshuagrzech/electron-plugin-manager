import React from 'react'
import { Sidebar } from './Sidebar'

interface LayoutProps {
  children: React.ReactNode
}

export function Layout({ children }: LayoutProps): React.ReactElement {
  return (
    <div className="flex h-full w-full bg-gray-950 text-gray-100 overflow-hidden font-sans selection:bg-electric-blue selection:text-white">
      <Sidebar />
      <main className="flex-1 flex flex-col min-w-0 bg-gray-900/50 relative">
        <div className="absolute inset-0 bg-[url('../assets/wavy-lines.svg')] bg-cover opacity-5 pointer-events-none mix-blend-overlay"></div>
        <div className="relative z-10 flex-1 flex flex-col h-full">
          {children}
        </div>
      </main>
    </div>
  )
}
