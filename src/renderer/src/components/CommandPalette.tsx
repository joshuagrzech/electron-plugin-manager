import { Command } from 'cmdk'
import { useEffect, useState } from 'react'
import { usePluginStore } from '../store/usePluginStore'
import { useAppStore } from '../store/useAppStore'
import {
  Library,
  ListMusic,
  Settings,
  Search,
  Activity,
  Search as FindSoundIcon,
  Plug
} from 'lucide-react'

export const CommandPalette = (): JSX.Element => {
  const [open, setOpen] = useState(false)
  const { setCurrentView, setSettingsOpen, plugins, setSelectedPluginId } = usePluginStore()
  const { setActiveMode } = useAppStore()

  useEffect(() => {
    const down = (e: KeyboardEvent): void => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((open) => !open)
      }
    }

    document.addEventListener('keydown', down)
    return () => document.removeEventListener('keydown', down)
  }, [])

  const runCommand = (command: () => void): void => {
    setOpen(false)
    command()
  }

  return (
    <Command.Dialog
      open={open}
      onOpenChange={setOpen}
      label="Global Command Menu"
      className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-slate-900/90 backdrop-blur-xl border border-slate-800 shadow-2xl rounded-xl p-0 z-50 overflow-hidden"
    >
      <div className="flex items-center border-b border-slate-800 px-3 bg-slate-900/50">
        <Search className="mr-2 h-4 w-4 shrink-0 opacity-50 text-slate-400" />
        <Command.Input
          placeholder="Type a command or search plugins..."
          className="flex h-11 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-slate-500 text-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
        />
      </div>
      <Command.List className="max-h-[300px] overflow-y-auto overflow-x-hidden p-2 custom-scrollbar">
        <Command.Empty className="py-6 text-center text-sm text-slate-500">
          No results found.
        </Command.Empty>

        <Command.Group
          heading="Modes"
          className="px-2 py-1.5 text-[10px] uppercase font-bold text-slate-500 tracking-wider"
        >
          <Command.Item
            onSelect={() => runCommand(() => setActiveMode('find-sound'))}
            className="relative flex cursor-pointer select-none items-center rounded-md px-2 py-2 text-sm outline-none aria-selected:bg-cyan-900/20 aria-selected:text-cyan-400 text-slate-300 transition-colors group"
          >
            <FindSoundIcon className="mr-2 h-4 w-4 group-aria-selected:text-cyan-400 text-slate-500" />
            <span>Find a Sound</span>
            <span className="ml-auto text-xs text-slate-600 font-mono">Cmd+1</span>
          </Command.Item>
          <Command.Item
            onSelect={() => runCommand(() => setActiveMode('maintenance'))}
            className="relative flex cursor-pointer select-none items-center rounded-md px-2 py-2 text-sm outline-none aria-selected:bg-amber-900/20 aria-selected:text-amber-400 text-slate-300 transition-colors group"
          >
            <Activity className="mr-2 h-4 w-4 group-aria-selected:text-amber-400 text-slate-500" />
            <span>Maintenance</span>
            <span className="ml-auto text-xs text-slate-600 font-mono">Cmd+2</span>
          </Command.Item>
        </Command.Group>

        <Command.Group
          heading="Plugins"
          className="px-2 py-1.5 text-[10px] uppercase font-bold text-slate-500 tracking-wider mt-2 border-t border-slate-800/50 pt-2"
        >
          {plugins.map((plugin) => (
            <Command.Item
              key={plugin.id}
              value={`${plugin.name} ${plugin.manufacturer}`}
              onSelect={() =>
                runCommand(() => {
                  setActiveMode('find-sound')
                  setCurrentView('plugins')
                  setSelectedPluginId(plugin.id)
                })
              }
              className="relative flex cursor-pointer select-none items-center rounded-md px-2 py-2 text-sm outline-none aria-selected:bg-slate-800 aria-selected:text-slate-100 text-slate-400 transition-colors"
            >
              <Plug className="mr-2 h-4 w-4" />
              <div className="flex flex-col">
                <span>{plugin.name}</span>
                <span className="text-[10px] text-slate-500">{plugin.manufacturer}</span>
              </div>
            </Command.Item>
          ))}
        </Command.Group>

        <Command.Group
          heading="Navigation"
          className="px-2 py-1.5 text-[10px] uppercase font-bold text-slate-500 tracking-wider mt-2 border-t border-slate-800/50 pt-2"
        >
          <Command.Item
            onSelect={() => runCommand(() => setCurrentView('plugins'))}
            className="relative flex cursor-pointer select-none items-center rounded-md px-2 py-2 text-sm outline-none aria-selected:bg-slate-800 aria-selected:text-slate-100 text-slate-400 transition-colors"
          >
            <Library className="mr-2 h-4 w-4" />
            <span>Library</span>
          </Command.Item>
          <Command.Item
            onSelect={() => runCommand(() => setCurrentView('presets'))}
            className="relative flex cursor-pointer select-none items-center rounded-md px-2 py-2 text-sm outline-none aria-selected:bg-slate-800 aria-selected:text-slate-100 text-slate-400 transition-colors"
          >
            <ListMusic className="mr-2 h-4 w-4" />
            <span>Presets</span>
          </Command.Item>
          <Command.Item
            onSelect={() => runCommand(() => setSettingsOpen(true))}
            className="relative flex cursor-pointer select-none items-center rounded-md px-2 py-2 text-sm outline-none aria-selected:bg-slate-800 aria-selected:text-slate-100 text-slate-400 transition-colors"
          >
            <Settings className="mr-2 h-4 w-4" />
            <span>Settings</span>
          </Command.Item>
        </Command.Group>
      </Command.List>
    </Command.Dialog>
  )
}
