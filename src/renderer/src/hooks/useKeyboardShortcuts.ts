import { useEffect } from 'react'
import { useAppStore } from '../store/useAppStore'

export function useKeyboardShortcuts(): void {
  const { setActiveMode } = useAppStore()

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      // Cmd/Ctrl + 1 or 2
      if ((event.metaKey || event.ctrlKey) && (event.key === '1' || event.key === '2')) {
        event.preventDefault()
        if (event.key === '1') {
          setActiveMode('find-sound')
        } else if (event.key === '2') {
          setActiveMode('maintenance')
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [setActiveMode])
}
