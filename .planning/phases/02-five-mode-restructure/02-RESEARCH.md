# Phase 2: Five-Mode Restructure - Research

**Researched:** 2026-01-18
**Domain:** Multi-mode React application architecture with keyboard shortcuts and transitions
**Confidence:** HIGH

## Summary

This phase requires restructuring the application from 2 modes (Find a Sound, Maintenance) to 5 distinct modes (Make a Sound, Find a Sound, Maintenance, Session Prep, Explore) with smooth transitions and keyboard shortcuts. The research investigated React architectural patterns for mode-based applications, keyboard shortcut management in Electron/React, and animation transitions using Framer Motion.

The standard approach is to use Zustand for mode state management (already in place), Framer Motion's AnimatePresence with `mode="wait"` for transitions, and either a custom hook with proper cleanup or a battle-tested library like react-hotkeys-hook for keyboard shortcuts. The existing codebase already has a foundation with useKeyboardShortcuts hook and Framer Motion installed.

**Primary recommendation:** Extend the existing Zustand store for 5 modes, wrap mode-specific views in AnimatePresence with mode="wait", add keyboard shortcuts for Cmd/Ctrl+3/4/5 to the existing useKeyboardShortcuts hook, and create view components following the MaintenanceView pattern.

## Standard Stack

The established libraries/tools for this domain:

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| zustand | 5.0.10 (installed) | Global mode state management | Lightweight, minimal boilerplate, works seamlessly with React 18+ concurrency features via useSyncExternalStore |
| framer-motion | 12.27.0 (installed) | View transitions and animations | Industry standard for declarative animations in React, excellent AnimatePresence for exit animations |
| React 19 | 19.2.1 (installed) | UI framework | Latest stable with improved hooks and transitions support |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| react-hotkeys-hook | 4.x | Keyboard shortcut management | If custom hook becomes complex, this provides scopes, cleanup, and conflict prevention |
| Electron Menu | Built-in | OS-level menu shortcuts | For menu-driven shortcuts (File > Open, etc.) |
| globalShortcut API | Built-in | System-wide shortcuts | When app needs shortcuts while not focused (rare for this use case) |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Zustand | Redux Toolkit | Redux adds ceremony (actions, reducers, slices) for simple mode switching - overkill for this use case |
| Custom hook | react-hotkeys-hook | Custom hook works fine for 5 shortcuts; library adds value at scale (10+ shortcuts with conflicts) |
| AnimatePresence | CSS transitions | AnimatePresence handles exit animations properly; CSS struggles with unmounting components |

**Installation:**
```bash
# All core dependencies already installed
# Optional: add react-hotkeys-hook if shortcuts become complex
npm install react-hotkeys-hook
```

## Architecture Patterns

### Recommended Project Structure
```
src/renderer/src/
├── components/
│   ├── MakeASoundView.tsx       # Mode 1: Plugin grid filtered for instruments/effects
│   ├── FindASoundView.tsx       # Mode 2: Preset browser (existing PresetBrowser)
│   ├── MaintenanceView.tsx      # Mode 3: System health (existing)
│   ├── SessionPrepView.tsx      # Mode 4: Session tracking
│   └── ExploreView.tsx          # Mode 5: Discovery/statistics
├── store/
│   └── useAppStore.ts           # Mode state (expand AppMode type to 5 modes)
└── hooks/
    └── useKeyboardShortcuts.ts  # Add Cmd/Ctrl + 3/4/5
```

### Pattern 1: Mode-Based View Rendering with AnimatePresence
**What:** Use a single AnimatePresence component wrapping conditional mode views with unique keys
**When to use:** For mutually exclusive modes where only one view is active at a time
**Example:**
```tsx
// Source: Verified pattern from motion.dev AnimatePresence docs + existing App.tsx structure
import { AnimatePresence, motion } from 'framer-motion'
import { useAppStore } from './store/useAppStore'

function App() {
  const { activeMode } = useAppStore()

  return (
    <MainLayout>
      <AnimatePresence mode="wait">
        {activeMode === 'make-sound' && (
          <motion.div
            key="make-sound"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
          >
            <MakeASoundView />
          </motion.div>
        )}
        {activeMode === 'find-sound' && (
          <motion.div key="find-sound" /* ... */>
            <FindASoundView />
          </motion.div>
        )}
        {/* ...other modes */}
      </AnimatePresence>
    </MainLayout>
  )
}
```

### Pattern 2: Zustand Mode State Management
**What:** Simple enum-based mode state with setter function
**When to use:** For application-wide mode switching without complex state logic
**Example:**
```tsx
// Source: Existing useAppStore.ts + Zustand best practices
import { create } from 'zustand'

export type AppMode =
  | 'make-sound'
  | 'find-sound'
  | 'maintenance'
  | 'session-prep'
  | 'explore'

interface AppState {
  activeMode: AppMode
  setActiveMode: (mode: AppMode) => void
}

export const useAppStore = create<AppState>((set) => ({
  activeMode: 'make-sound',
  setActiveMode: (mode) => set({ activeMode: mode })
}))
```

### Pattern 3: Centralized Keyboard Shortcuts Hook
**What:** Single useEffect hook managing all keyboard shortcuts with proper cleanup
**When to use:** For app-level shortcuts that need to work globally within the app window
**Example:**
```tsx
// Source: Existing useKeyboardShortcuts.ts + Electron keyboard shortcuts docs
import { useEffect } from 'react'
import { useAppStore } from '../store/useAppStore'

export function useKeyboardShortcuts(): void {
  const { setActiveMode } = useAppStore()

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      // CommandOrControl pattern: Cmd on macOS, Ctrl on Windows/Linux
      const cmdOrCtrl = event.metaKey || event.ctrlKey

      if (cmdOrCtrl && event.key >= '1' && event.key <= '5') {
        event.preventDefault()
        const modeMap: Record<string, AppMode> = {
          '1': 'make-sound',
          '2': 'find-sound',
          '3': 'maintenance',
          '4': 'session-prep',
          '5': 'explore'
        }
        setActiveMode(modeMap[event.key])
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [setActiveMode])
}
```

### Pattern 4: Mode Switcher UI Component
**What:** Segmented control with animated indicator using Framer Motion layoutId
**When to use:** For visible mode switching UI in sidebar or header
**Example:**
```tsx
// Source: Existing Sidebar.tsx pattern with motion.div layoutId
const modes: Array<{ id: AppMode; label: string; icon: IconComponent }> = [
  { id: 'make-sound', label: 'Make a Sound', icon: Music },
  { id: 'find-sound', label: 'Find a Sound', icon: Search },
  // ...
]

return (
  <div className="space-y-1">
    {modes.map((mode) => (
      <button
        key={mode.id}
        onClick={() => setActiveMode(mode.id)}
        className="relative"
      >
        {activeMode === mode.id && (
          <motion.div
            layoutId="active-mode-pill"
            className="absolute inset-0 bg-slate-800 rounded-lg"
            transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
          />
        )}
        <mode.icon className="relative z-10" />
        <span className="relative z-10">{mode.label}</span>
      </button>
    ))}
  </div>
)
```

### Anti-Patterns to Avoid
- **Using index or non-unique keys in AnimatePresence:** Breaks exit animations when content changes
- **Placing AnimatePresence inside conditionals:** Must be mounted when exit animation needs to run
- **Using React.Fragment as direct child of AnimatePresence:** Fragments don't preserve keys properly
- **Forgetting event listener cleanup:** Causes memory leaks on component unmount
- **Using globalShortcut for in-app shortcuts:** Captures shortcuts system-wide, conflicts with other apps
- **Multiple independent keydown listeners:** Creates race conditions and duplicate cleanup logic

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Keyboard shortcut management | Manual addEventListener for each component | react-hotkeys-hook (if >10 shortcuts) | Handles scope conflicts, cleanup, modifier key normalization, prevents input field conflicts |
| Exit animations | CSS :not(.mounted) selectors | AnimatePresence | CSS can't detect when React unmounts components; AnimatePresence keeps elements in DOM during exit |
| Cross-platform keyboard modifiers | if (isMac) check Cmd else check Ctrl | event.metaKey \|\| event.ctrlKey | Already handles platform differences; Electron docs recommend CommandOrControl pattern |
| Spring animation curves | Custom easing functions | Framer Motion spring transitions | Physics-based springs feel more natural than easing curves for UI transitions |
| Mode state persistence | localStorage + useState | Zustand persist middleware | Handles serialization, hydration, SSR compatibility automatically |

**Key insight:** Keyboard shortcuts seem trivial until you have multiple components competing for the same keys, forget cleanup, or need to prevent shortcuts in input fields. Exit animations are impossible with pure CSS because React removes elements from the DOM before CSS can transition them.

## Common Pitfalls

### Pitfall 1: AnimatePresence Direct Children Not Keyed
**What goes wrong:** Exit animations don't fire, new content appears instantly
**Why it happens:** AnimatePresence tracks which component is leaving by comparing `key` props on direct children
**How to avoid:** Always provide unique `key` prop to direct children of AnimatePresence (use mode name as key)
**Warning signs:** Mode switches but no animation plays; content jumps abruptly

### Pitfall 2: Memory Leaks from Uncleaned Event Listeners
**What goes wrong:** App slows down over time, keyboard shortcuts fire multiple times
**Why it happens:** addEventListener without corresponding removeEventListener keeps references to unmounted components
**How to avoid:** Always return cleanup function from useEffect that removes the listener
**Warning signs:** Multiple shortcuts executing per keypress; React DevTools shows orphaned listeners

### Pitfall 3: Keyboard Shortcuts Firing in Input Fields
**What goes wrong:** User types "3" in a text field and mode switches unexpectedly
**Why it happens:** Global keydown listener doesn't check if user is typing in an input
**How to avoid:** Check `event.target.tagName` or use react-hotkeys-hook which filters automatically
**Warning signs:** Shortcuts fire while typing notes, search queries, or form data

### Pitfall 4: Using AnimatePresence with mode="sync" for Route-Like Views
**What goes wrong:** Old and new views overlap during transition, layout shifts, visual chaos
**Why it happens:** mode="sync" allows simultaneous enter/exit; both views render at same time
**How to avoid:** Use mode="wait" for mutually exclusive views so old view exits before new enters
**Warning signs:** Flash of both views visible, layout jumping, content overlapping

### Pitfall 5: Forgetting to Prevent Default on Shortcuts
**What goes wrong:** Browser's built-in shortcuts also fire (Cmd+3 might switch tabs)
**Why it happens:** Not calling event.preventDefault() on matched shortcuts
**How to avoid:** Always preventDefault() after verifying the shortcut matches
**Warning signs:** Mode switches AND browser action happens (tab switch, bookmark creation)

### Pitfall 6: AnimatePresence Grandchildren Pattern
**What goes wrong:** Wrapping motion.div in another component breaks exit detection
**Why it happens:** AnimatePresence only detects mounting/unmounting of direct children
**How to avoid:** motion.div must be the direct child of AnimatePresence
**Warning signs:** Enter animations work but exit animations never fire
**Example of WRONG pattern:**
```tsx
<AnimatePresence>
  {show && <Wrapper><motion.div>content</motion.div></Wrapper>}
</AnimatePresence>
```
**Correct pattern:**
```tsx
<AnimatePresence>
  {show && <motion.div>content</motion.div>}
</AnimatePresence>
```

## Code Examples

Verified patterns from official sources:

### Spring Transition Configuration
```typescript
// Source: Framer Motion documentation + existing Sidebar.tsx
const transition = {
  type: 'spring',
  bounce: 0.2,      // Controls bounciness (0 = no bounce, 1 = very bouncy)
  duration: 0.6     // Time-based spring (easier than stiffness/damping)
}

// For faster, snappier transitions:
const snappyTransition = {
  type: 'spring',
  bounce: 0.1,
  duration: 0.3
}

// For smooth, gentle transitions (default-ish):
const gentleTransition = {
  type: 'spring',
  damping: 10,      // Physics-based (higher = less oscillation)
  stiffness: 100,   // Higher = faster
  mass: 1           // Higher = more inertia
}
```

### Electron Keyboard Shortcut Platform Compatibility
```typescript
// Source: https://www.electronjs.org/docs/latest/tutorial/keyboard-shortcuts
// CommandOrControl automatically maps to:
// - Cmd (⌘) on macOS
// - Ctrl on Windows/Linux

// In renderer (React):
const isCmdOrCtrl = event.metaKey || event.ctrlKey

// In main process (Menu accelerators):
{
  label: 'Make a Sound',
  accelerator: 'CommandOrControl+1',
  click: () => mainWindow.webContents.send('switch-mode', 'make-sound')
}
```

### AnimatePresence Mode Options
```tsx
// Source: motion.dev AnimatePresence documentation
// mode="wait" - Exit completes before enter starts (best for page/mode transitions)
<AnimatePresence mode="wait">
  {activeMode === 'make-sound' && <MakeASoundView key="make-sound" />}
</AnimatePresence>

// mode="sync" - Enter and exit happen simultaneously (good for overlays)
<AnimatePresence mode="sync">
  {isOpen && <Modal key="modal" />}
</AnimatePresence>

// mode="popLayout" - Layout animations during exit (advanced)
<AnimatePresence mode="popLayout">
  {items.map(item => <Item key={item.id} layout />)}
</AnimatePresence>
```

### Proper Event Listener Cleanup
```typescript
// Source: React documentation + memory leak prevention best practices
useEffect(() => {
  const handler = (event: KeyboardEvent) => {
    // Check if user is typing in input/textarea
    const target = event.target as HTMLElement
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
      return // Don't trigger shortcuts while typing
    }

    // Handle shortcut...
  }

  window.addEventListener('keydown', handler)

  // CRITICAL: Return cleanup function
  return () => window.removeEventListener('keydown', handler)
}, [dependencies])
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| AnimatePresence exitBeforeEnter | AnimatePresence mode="wait" | Framer Motion v7+ (2022) | Clearer API; exitBeforeEnter deprecated but still works |
| Physics springs only (stiffness/damping) | Duration-based springs (duration + bounce) | Framer Motion v10+ (2023) | Easier to design animations without physics knowledge |
| Multiple mode contexts | Single Zustand store | Zustand adoption (2021+) | Less boilerplate, better DevTools, automatic batching |
| Class-based shortcuts | Hook-based shortcuts | React 16.8+ (2019) | Automatic cleanup, less code, functional component compatible |
| Global window.location routing | Client-side mode state | SPA era (2015+) | No page reloads, instant transitions, better UX |

**Deprecated/outdated:**
- **exitBeforeEnter prop:** Renamed to `mode="wait"` in Framer Motion v7+, old prop still works but shows console warning
- **react-shortcuts library:** Unmaintained since 2019, use react-hotkeys-hook instead
- **Direct setState in event handlers:** Zustand/Redux preferred for global app state like active mode

## Open Questions

Things that couldn't be fully resolved:

1. **Should keyboard shortcuts work in Maintenance mode's input fields?**
   - What we know: Input field detection is standard practice to prevent conflicts
   - What's unclear: Whether power users want shortcuts everywhere (like Vim) or only outside inputs
   - Recommendation: Start with input field filtering (safer default), add opt-in "power mode" later if requested

2. **AnimatePresence performance with complex view components**
   - What we know: AnimatePresence keeps old view in DOM during exit animation (slight memory overhead)
   - What's unclear: Performance impact with large plugin lists (1000+ plugins) rendered during transition
   - Recommendation: Test with realistic data; if laggy, consider reducing animation duration or using layoutId for shared elements

3. **Should modes have unique URLs for deep linking?**
   - What we know: Current implementation uses in-memory state only (modes don't affect URL)
   - What's unclear: User expectation for bookmarking specific modes or browser back button behavior
   - Recommendation: Defer to Phase 3+; add URL routing if users request "send link to specific mode" feature

## Sources

### Primary (HIGH confidence)
- [Electron Keyboard Shortcuts Tutorial](https://www.electronjs.org/docs/latest/tutorial/keyboard-shortcuts) - Official Electron documentation
- Existing codebase verification (useAppStore.ts, Sidebar.tsx, useKeyboardShortcuts.ts)
- Zustand GitHub and documentation (zustand.docs.pmnd.rs)
- Framer Motion installed version 12.27.0 confirmed in package.json

### Secondary (MEDIUM confidence)
- [Understanding AnimatePresence in Framer Motion](https://medium.com/javascript-decoded-in-plain-english/understanding-animatepresence-in-framer-motion-attributes-usage-and-a-common-bug-914538b9f1d3) - Common bugs verified against motion.dev docs
- [React State Management 2025](https://www.zignuts.com/blog/react-state-management-2025) - Zustand patterns cross-verified with official docs
- [React Hotkeys Hook](https://react-hotkeys-hook.vercel.app/) - Library documentation for optional dependency
- [Patterns.dev React Stack 2026](https://www.patterns.dev/react/react-2026/) - Ecosystem trends
- [Tania Rascia: Keyboard Shortcut Hook](https://www.taniarascia.com/keyboard-shortcut-hook-react/) - Custom hook patterns

### Tertiary (LOW confidence - flagged for validation)
- WebSearch results for "spring transition default values" - No authoritative defaults found, marked for testing
- WebSearch results for "multi-mode app patterns" - General patterns, not Electron-specific

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - All libraries already installed and verified in package.json
- Architecture: HIGH - Patterns verified in existing codebase (Sidebar.tsx uses layoutId, useKeyboardShortcuts exists)
- Pitfalls: HIGH - AnimatePresence bugs documented in official GitHub issues, memory leak patterns well-known

**Research date:** 2026-01-18
**Valid until:** ~2026-02-18 (30 days - stable ecosystem, low churn)

**Notes:**
- Framer Motion and Zustand are stable, mature libraries with infrequent breaking changes
- React 19 is latest stable; no major React changes expected in next 30 days
- Keyboard shortcut patterns are evergreen (unchanged since React Hooks introduction)
