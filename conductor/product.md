# Initial Concept
create a modern electron application for the management of music production plugins. Think of it is a much more helpful and bespoke spreadsheet. Like owlplug but with more features. Both in managing the actual installation and configuration of the plugins, but also helpful when using the plugins in the music production process

# Product Definition

## 1. Target Audience
*   **Hobbyist Musicians & Home Studio Owners:** Individuals who manage their own plugin libraries and need an efficient way to organize and retrieve tools during creative sessions.

## 2. Core Capabilities
*   **Automated Library Management:** Intelligent scanning and categorization of audio plugins across standard formats (VST, AU, VST3, CLAP).
*   **Linux Wine & Yabridge Support:** Integrated management for Windows VST plugins on Linux via `yabridge`, providing a GUI wrapper for path configuration and bridge synchronization.
*   **Installation Lifecycle:** Tools to manage the installation, updating, and version tracking of plugins, ensuring the studio environment remains stable and up-to-date.
*   **Comprehensive Organization:** A flexible, "bespoke spreadsheet-like" interface that allows users to organize every aspect of their plugin collection, adapting to their personal workflow.

## 3. Workflow Support features
*   **Contextual Notes & Ratings:** Ability to attach personal notes (e.g., "Good for warm bass") and ratings to plugins, aiding in selection during production.
*   **Advanced Metadata & Discovery:** Multi-dimensional organization through a hybrid tagging system, editable manufacturer details, and base category classifications (Instrument, Effect, etc.), with comprehensive sidebar filtering.
*   **Universal Preset Management:** A centralized system to store, organize, and retrieve presets. Includes automated metadata extraction from text-based formats, hierarchical file management, and cross-plugin associations. Presets can be annotated with their own ratings, tags, and favorites.

# Design & Technical Vision (Glass Rack)

## 1. Aesthetic: "Glass Rack"
*   **Visual Style:** Premium, hardware-inspired dark theme.
*   **Backgrounds:** `slate-950` with subtle glass morphism (backdrop blur).
*   **Accents:** `cyan-400` for highlights, focus rings, and active states.
*   **Typography:** Inter typography for a clean, modern interface.
*   **Interactions:** Fluid layout transitions and card hovers using Framer Motion (spring physics, layout animations).

## 2. Technical Foundation
*   **Component Architecture:** shadcn/ui + Radix UI primitives for accessible, unstyled, and composable components.
*   **Search & Interaction:** `cmdk` command palette as the primary method for search and interaction.
*   **Accessibility:** WCAG AA compliant, full keyboard navigation (Tab, Arrow keys, Enter/Space), and accessible focus indicators (3px cyan-400 rings).
*   **Notifications:** Radix Toast for consistent success/error feedback.
