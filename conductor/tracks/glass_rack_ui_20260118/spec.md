# Track Specification - Glass Rack UI Migration

## Overview
This track focuses on migrating the existing UI to the new "Glass Rack" design system. This involves updating design tokens, introducing shadcn/ui and Radix UI primitives, adding Framer Motion animations, and implementing a command palette.

## Goals
- Transition the visual aesthetic to a premium, hardware-inspired dark theme.
- Enhance accessibility and keyboard navigation.
- Improve user experience with fluid animations and a modern interaction model (command palette).
- Maintain all existing functionality during the incremental migration.

## Scope

### Design Tokens & Base Setup
- [ ] Update `tailwind.config.js` with `slate-950` backgrounds and `cyan-400` accents.
- [ ] Configure Inter typography.
- [ ] Initialize shadcn/ui and Radix UI foundation.

### Component Migration (Incremental)
- [ ] **Sidebar Redesign:** Glass aesthetic, mode-switching ready, improved typography.
- [ ] **Main Layout:** Refactor for backdrop blur and glass morphism effects.
- [ ] **Plugin Card Redesign:** Blurred logo background, tag pills, hover glow effects.
- [ ] **Detail Panel Redesign:** Slide-in with spring animation (Framer Motion).
- [ ] **Settings Modal Redesign:** Radix Dialog with backdrop blur.
- [ ] **Preset Browser Redesign:** Consistent with the new "Glass Rack" system.
- [ ] **Yabridge Settings Redesign:** Use Radix Accordion for collapsible panels.

### New Interactive Features
- [ ] **Command Palette:** Implement `cmdk` for primary search and navigation.
- [ ] **Toast Notifications:** Implement Radix Toast for feedback.
- [ ] **Animations:** Integrate Framer Motion for layout transitions and card hovers.

### Accessibility & UX
- [ ] **Keyboard Navigation:** Full support for Tab, Arrow keys, Enter/Space.
- [ ] **Focus Indicators:** 3px `cyan-400` rings for all interactive elements.

## Success Criteria
- The application reflects the "Glass Rack" aesthetic across all main views.
- All existing features (scanning, tagging, presets, yabridge) remain fully functional.
- Keyboard-only navigation is possible for all core workflows.
- Search and interaction can be performed via the command palette.
- UI animations are fluid (60fps) and enhance the "premium" feel.
