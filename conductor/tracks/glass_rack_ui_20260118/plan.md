# Implementation Plan - Glass Rack UI Migration

## Phase 1: Foundation & Design Tokens [checkpoint: c457fb9]
Establish the base theme, typography, and component library foundation.

- [x] Task: Update Tailwind Configuration [47b9817]
    - [ ] Update `tailwind.config.js` with `slate-950`, `cyan-400` accents, and shadcn/ui variables.
    - [ ] Configure Inter typography as the default font.
- [x] Task: Initialize shadcn/ui & Radix UI [5ae52b8]
    - [ ] Install necessary dependencies (`shadcn/ui` CLI, `radix-ui` primitives).
    - [ ] Set up the `components/ui` directory and base primitives (Button, Input, Dialog, etc.).
- [x] Task: Set up Framer Motion & cmdk [29baea2]
    - [ ] Install `framer-motion` and `cmdk`.
    - [ ] Create a basic Command Palette component shell.
- [ ] Task: Conductor - User Manual Verification 'Phase 1: Foundation & Design Tokens' (Protocol in workflow.md)

## Phase 2: Core Layout & Navigation Redesign [checkpoint: 68426bc]
Refactor the main shell of the application to the "Glass Rack" aesthetic.

- [x] Task: Redesign Main Layout Shell [40decbd]
    - [ ] Update `Layout.tsx` with glass morphism (backdrop blur, border transparency).
    - [ ] Implement global focus indicators (3px `cyan-400` rings).
- [x] Task: Redesign Sidebar Component [2b3d62b]
    - [ ] Apply glass aesthetic and updated typography.
    - [ ] Add mode-switching placeholders and improve hover/active states with Framer Motion.
- [x] Task: Implement Command Palette (v1) [1240afe]
    - [ ] Wire up `cmdk` to existing search functionality.
    - [ ] Support navigation to different sections (Plugins, Presets, Settings).
- [ ] Task: Conductor - User Manual Verification 'Phase 2: Core Layout & Navigation Redesign' (Protocol in workflow.md)

## Phase 3: Plugin Discovery & Detail View Redesign [checkpoint: fd99baf]
Migrate the primary plugin management interface.

- [x] Task: Redesign Plugin Table/Grid [9bf1310]
    - [ ] Implement "Plugin Card" concept with blurred logo backgrounds and tag pills.
    - [ ] Add hover glow effects and spring animations using Framer Motion.
- [x] Task: Redesign Detail Panel [a160394]
    - [ ] Implement slide-in animation with Framer Motion.
    - [ ] Update typography and spacing to match the new system.
- [x] Task: Implement Toast Notifications [12988f8]
    - [ ] Replace any alert/console logs with Radix Toast notifications.
- [ ] Task: Conductor - User Manual Verification 'Phase 3: Plugin Discovery & Detail View Redesign' (Protocol in workflow.md)

## Phase 4: Secondary Views & Settings Redesign
Migrate presets and configuration views.

- [x] Task: Redesign Preset Browser [a7c2cf0]
    - [ ] Update the preset list/table to match the new visual style.
    - [ ] Apply glass morphism to the preset accordion.
- [x] Task: Redesign Settings & Yabridge Modals [8c9d71f]
    - [ ] Refactor `SettingsModal` and `YabridgeSettings` using Radix Dialog and Accordion.
    - [ ] Ensure consistent spacing and "Glass Rack" styling.
- [x] Task: Final Polish & Keyboard Navigation Audit [b6601a4]
    - [ ] Perform a full sweep to ensure all components support keyboard navigation (Tab/Arrows).
    - [ ] Finalize animations and transitions for consistent "premium" feel.
- [ ] Task: Conductor - User Manual Verification 'Phase 4: Secondary Views & Settings Redesign' (Protocol in workflow.md)
