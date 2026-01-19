import { Command } from 'cmdk'
import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useState } from 'react'
import { usePluginStore } from '../store/usePluginStore'
import { Library, ListMusic, Settings, Search } from 'lucide-react'
import { cn } from '../lib/utils'

export const CommandPalette = () => {
  const [open, setOpen] = useState(false)
  const { setCurrentView, setSettingsOpen } = usePluginStore()

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((open) => !open)
      }
    }

    document.addEventListener('keydown', down)
    return () => document.removeEventListener('keydown', down)
  }, [])

  const runCommand = (command: () => void) => {
    setOpen(false)
    command()
  }

  return (
    <Command.Dialog
      open={open}
      onOpenChange={setOpen}
      label="Global Command Menu"
      className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-popover border border-border shadow-2xl rounded-lg p-0 z-50 text-popover-foreground overflow-hidden"
    >
      <div className="flex items-center border-b border-border px-3" cmdk-input-wrapper="">
        <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
        <Command.Input
          placeholder="Type a command or search..."
          className="flex h-11 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
        />
      </div>
      <Command.List className="max-h-[300px] overflow-y-auto overflow-x-hidden p-2">
        <Command.Empty className="py-6 text-center text-sm text-muted-foreground">
          No results found.
        </Command.Empty>

        <Command.Group
          heading="Navigation"
          className="px-2 py-1.5 text-xs font-medium text-muted-foreground"
        >
          <Command.Item
            onSelect={() => runCommand(() => setCurrentView('plugins'))}
            className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none aria-selected:bg-accent aria-selected:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
          >
            <Library className="mr-2 h-4 w-4" />
            <span>Library</span>
            <span className="ml-auto text-xs tracking-widest text-muted-foreground">G P</span>
          </Command.Item>
          <Command.Item
            onSelect={() => runCommand(() => setCurrentView('presets'))}
            className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none aria-selected:bg-accent aria-selected:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
          >
            <ListMusic className="mr-2 h-4 w-4" />
            <span>Presets</span>
            <span className="ml-auto text-xs tracking-widest text-muted-foreground">G R</span>
          </Command.Item>
          <Command.Item
            onSelect={() => runCommand(() => setSettingsOpen(true))}
            className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none aria-selected:bg-accent aria-selected:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
          >
            <Settings className="mr-2 h-4 w-4" />
            <span>Settings</span>
            <span className="ml-auto text-xs tracking-widest text-muted-foreground">⌘ ,</span>
          </Command.Item>
        </Command.Group>
      </Command.List>
    </Command.Dialog>
  )
}
