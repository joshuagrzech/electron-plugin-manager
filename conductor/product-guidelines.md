# Product Guidelines: Plugin Assistant

## Visual Identity: "The Glass Rack"
- **Aesthetic:** Translucent, hardware-inspired, expensive, and fluid.
- **Color Palette:**
    - **Primary Background:** Slate-950 (#020617) - Main canvas.
    - **Elevated Panels:** Slate-900 (#0f172a).
    - **Cards/Modals:** Slate-800 (#1e293b).
    - **Primary Accent:** Cyan-400 (#22d3ee) - Active states, focus rings.
    - **Secondary Accent:** Amber-400 (#fbbf24) - Warnings.
    - **Success:** Emerald-400 (#34d399).
    - **Danger:** Rose-400 (#fb7185).
- **Typography:**
    - **Font:** Inter (system fallback).
    - **Display:** text-2xl font-semibold (Plugin names).
    - **Body:** text-sm font-normal (Metadata).
    - **Caption:** text-xs font-medium text-white/70 (Labels).
- **Spacing:** `p-4` (16px) padding, `gap-4` (16px) grid gaps.
- **Radius:** `rounded-lg` (8px) for cards/inputs, `rounded-xl` (12px) for modals.

## Interaction Principles
- **Fluidity:** Use Framer Motion for all layout transitions and micro-interactions.
- **Mode Switching:** 300ms crossfade with spring animations.
- **Responsiveness:** Immediate visual feedback ( < 100ms) for search and filtering.
- **Focus:** High-contrast cyan-400 focus rings for accessibility and clarity.

## Prose & Communication
- **Tone:** Professional Assistant.
- **Voice:** Helpful, direct, and concise. 
- **Terminology:** Use studio-accurate terms (e.g., "VST3", "Sync", "Wine Prefix", "Metadata") without being overly verbose.
- **Feedback:** Use non-intrusive Toast notifications for status updates and inline validation for forms.

## Accessibility
- **Standards:** WCAG AA compliant contrast (4.5:1 minimum).
- **Navigation:** Full keyboard support (Tab, Arrows, Enter, Escape).
- **Motion:** Respect `prefers-reduced-motion` settings.
