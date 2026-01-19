import { useEffect } from 'react'
import { useAppStore, AppMode } from '../store/useAppStore'

export function useKeyboardShortcuts(): void {
  const { setActiveMode } = useAppStore()

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      const modeMap: Record<string, AppMode> = {
        '1': 'make-sound',
        '2': 'find-sound',
        '3': 'maintenance',
        '4': 'session-prep',
        '5': 'explore'
      }

      // Cmd/Ctrl + 1-5
      if ((event.metaKey || event.ctrlKey) && event.key >= '1' && event.key <= '5') {
        event.preventDefault()
        setActiveMode(modeMap[event.key])
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [setActiveMode])
}
