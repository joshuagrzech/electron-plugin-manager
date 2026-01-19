import { Command } from 'cmdk'
import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useState } from 'react'

export const CommandPalette = () => {
  const [open, setOpen] = useState(false)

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

  return (
    <Command.Dialog
      open={open}
      onOpenChange={setOpen}
      label="Global Command Menu"
      className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-popover border border-border shadow-2xl rounded-lg p-2 z-50 text-popover-foreground"
    >
      <Command.Input 
        placeholder="Type a command or search..." 
        className="w-full bg-transparent p-3 outline-none text-foreground placeholder:text-muted-foreground border-b border-border mb-2" 
      />
      <Command.List className="max-h-[300px] overflow-y-auto overflow-x-hidden">
        <Command.Empty className="p-4 text-center text-sm text-muted-foreground">No results found.</Command.Empty>
        <Command.Group heading="Suggestions" className="text-xs text-muted-foreground font-medium px-2 py-1.5">
          <Command.Item className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none aria-selected:bg-accent aria-selected:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50">
            Search Plugins...
          </Command.Item>
          <Command.Item className="relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none aria-selected:bg-accent aria-selected:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50">
            Search Presets...
          </Command.Item>
        </Command.Group>
      </Command.List>
    </Command.Dialog>
  )
}
