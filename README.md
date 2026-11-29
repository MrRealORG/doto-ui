<div align="center">

<img src="docs/banner.png" alt="Doto UI — dot-matrix React components" width="100%" />

# Doto UI

**An open-source, dot-matrix React component library — inspired by Nothing OS.**
Monochrome surfaces, one red accent, LED-style type and iOS-grade motion.

[**Live demo**](https://doto-ui.ahmadraza.cv) · [**Docs**](https://doto-ui.ahmadraza.cv/docs) · [Install with npx](#install-with-npx) · [Components](#components) · [Usage](#usage) · [Contributing](CONTRIBUTING.md)

[![npm](https://img.shields.io/npm/v/doto-ui-cli?label=doto-ui-cli&color=ff1f2c&logo=npm)](https://www.npmjs.com/package/doto-ui-cli)
![React 19](https://img.shields.io/badge/React-19-000?logo=react&logoColor=white)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-000?logo=tailwindcss&logoColor=white)
![Vite 7](https://img.shields.io/badge/Vite-7-000?logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-000?logo=typescript&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-ff1f2c)

</div>

---

## What it is

Doto UI is a collection of copy-paste React components, live widgets and animated icons designed in a
dot-matrix visual language: black and white, a single red accent, glyph-style lighting and tactile motion.
Every piece is a self-contained `.tsx` file you can read, copy and adapt — no package to install, no runtime theme provider.

The showcase site lets you play with each component live and open its source. Many entries also include
reference ports for **Jetpack Compose** and **SwiftUI** in the code drawer.

**Highlights**

- 🔴 **Dot-matrix everything** — a hand-drawn 5×7 dot font, dot canvases, LED marquees and glyph progress bars.
- 🧩 **77 self-registering kit components** in [`src/kit`](src/kit), each one file, plus the showcase widgets and icon set.
- ✨ **Motion with feel** — flip clock, cover flow, magnify dock, goo and liquid switches, elastic sliders, swipe decks.
- 🔊 **Synthesised UI sounds** — interaction sounds generated with the Web Audio API (no audio files).
- 🌗 **Dark & light themes** with a swappable accent colour via CSS variables.
- 📱 **Responsive** — works on desktop and mobile, touch included.

## Live demo & docs

👉 **https://doto-ui.ahmadraza.cv** — live showcase

📖 **https://doto-ui.ahmadraza.cv/docs** — documentation: [installation](https://doto-ui.ahmadraza.cv/docs/installation),
[CLI reference](https://doto-ui.ahmadraza.cv/docs/cli), [theming](https://doto-ui.ahmadraza.cv/docs/theming),
[Next.js](https://doto-ui.ahmadraza.cv/docs/nextjs), [manual install](https://doto-ui.ahmadraza.cv/docs/manual-installation)
and a [page for every component](https://doto-ui.ahmadraza.cv/docs/components) with live preview, install command, files and usage.

| Desktop | Mobile |
| --- | --- |
| <img src="docs/screenshot-desktop.png" alt="Doto UI desktop" width="640" /> | <img src="docs/screenshot-mobile.png" alt="Doto UI mobile" width="220" /> |

## Components

The [`src/kit`](src/kit) folder holds one component per file. Each file exports a default demo component and a
`meta` object (title, group, description, plus Compose / SwiftUI snippets) that the showcase picks up automatically.

<details open>
<summary><b>Controls</b> (12)</summary>

- Dual Range — [`src/kit/range-slider.tsx`](src/kit/range-slider.tsx)
- Elastic Slider — [`src/kit/elastic-slider.tsx`](src/kit/elastic-slider.tsx)
- Glyph Ringtone Composer — [`src/kit/ringtone-matrix.tsx`](src/kit/ringtone-matrix.tsx)
- Glyph Sequencer — [`src/kit/sequencer.tsx`](src/kit/sequencer.tsx)
- Goo Switch — [`src/kit/goo-switch.tsx`](src/kit/goo-switch.tsx)
- Hardware Audio Routing Hub — [`src/kit/audio-route-hub.tsx`](src/kit/audio-route-hub.tsx)
- Liquid Switch — [`src/kit/liquid-switch.tsx`](src/kit/liquid-switch.tsx)
- Mechanical Keycap Button — [`src/kit/mechanical-keycap.tsx`](src/kit/mechanical-keycap.tsx)
- Pull-Cord Lamp — [`src/kit/lamp-switch.tsx`](src/kit/lamp-switch.tsx)
- Stardust Slider — [`src/kit/stardust-slider.tsx`](src/kit/stardust-slider.tsx)
- Thermal Dial — [`src/kit/thermal.tsx`](src/kit/thermal.tsx)
- Waveform Scrubber — [`src/kit/scrubber.tsx`](src/kit/scrubber.tsx)

</details>

<details>
<summary><b>Inputs</b> (4)</summary>

- Passcode Keypad — [`src/kit/passcode-keypad.tsx`](src/kit/passcode-keypad.tsx)
- Password Strength — [`src/kit/password.tsx`](src/kit/password.tsx)
- Shortcut Recorder — [`src/kit/shortcut.tsx`](src/kit/shortcut.tsx)
- Spotlight Quick Search — [`src/kit/spotlight-search.tsx`](src/kit/spotlight-search.tsx)

</details>

<details>
<summary><b>Cards</b> (5)</summary>

- Cover Flow — [`src/kit/cover-flow.tsx`](src/kit/cover-flow.tsx)
- Pricing Toggle — [`src/kit/pricing.tsx`](src/kit/pricing.tsx)
- Ride Tracker — [`src/kit/ride.tsx`](src/kit/ride.tsx)
- Swipe Deck — [`src/kit/swipe-deck.tsx`](src/kit/swipe-deck.tsx)
- Tilt Card — [`src/kit/tilt-card.tsx`](src/kit/tilt-card.tsx)

</details>

<details>
<summary><b>Navigation</b> (3)</summary>

- Magnify Dock — [`src/kit/dock.tsx`](src/kit/dock.tsx)
- Morph Menu — [`src/kit/morph-menu.tsx`](src/kit/morph-menu.tsx)
- iOS Status Bar — [`src/kit/status-bar.tsx`](src/kit/status-bar.tsx)

</details>

<details>
<summary><b>Feedback</b> (5)</summary>

- Haptic Modal Prompt — [`src/kit/modal-dialog.tsx`](src/kit/modal-dialog.tsx)
- Hold to Confirm — [`src/kit/hold-confirm.tsx`](src/kit/hold-confirm.tsx)
- Like Burst — [`src/kit/like-burst.tsx`](src/kit/like-burst.tsx)
- Pull to Refresh — [`src/kit/pull-refresh.tsx`](src/kit/pull-refresh.tsx)
- Volume HUD — [`src/kit/volume-hud.tsx`](src/kit/volume-hud.tsx)

</details>

<details>
<summary><b>Lists</b> (3)</summary>

- Long-Press Menu — [`src/kit/long-press.tsx`](src/kit/long-press.tsx)
- Reaction Bar — [`src/kit/reactions.tsx`](src/kit/reactions.tsx)
- Reorder List — [`src/kit/reorder-list.tsx`](src/kit/reorder-list.tsx)

</details>

<details>
<summary><b>3D & Depth</b> (6)</summary>

- 3D Card Deck — [`src/kit/card-deck.tsx`](src/kit/card-deck.tsx)
- 3D Ring Carousel — [`src/kit/ring-carousel.tsx`](src/kit/ring-carousel.tsx)
- Extruded 3D Text — [`src/kit/depth-text.tsx`](src/kit/depth-text.tsx)
- Glass Gallery — [`src/kit/image-glass.tsx`](src/kit/image-glass.tsx)
- Holographic Panel — [`src/kit/holo-panel.tsx`](src/kit/holo-panel.tsx)
- Parallax Depth — [`src/kit/parallax-depth.tsx`](src/kit/parallax-depth.tsx)

</details>

<details>
<summary><b>Motion & Text</b> (29)</summary>

- AI Image Generation — [`src/kit/ai-image-gen.tsx`](src/kit/ai-image-gen.tsx)
- Aurora Field — [`src/kit/aurora.tsx`](src/kit/aurora.tsx)
- Blur Reveal — [`src/kit/blur-text.tsx`](src/kit/blur-text.tsx)
- Count Up — [`src/kit/count-up.tsx`](src/kit/count-up.tsx)
- Dot Lens — [`src/kit/dot-lens.tsx`](src/kit/dot-lens.tsx)
- Dot Matrix Canvas — [`src/kit/dot-canvas.tsx`](src/kit/dot-canvas.tsx)
- Flip Clock — [`src/kit/flip-clock.tsx`](src/kit/flip-clock.tsx)
- Glitch Text — [`src/kit/glitch-text.tsx`](src/kit/glitch-text.tsx)
- Gradient Text — [`src/kit/gradient-text.tsx`](src/kit/gradient-text.tsx)
- Interactive Dot Grid — [`src/kit/interactive-dot-grid.tsx`](src/kit/interactive-dot-grid.tsx)
- LED Marquee — [`src/kit/dot-marquee.tsx`](src/kit/dot-marquee.tsx)
- Layered Waves — [`src/kit/waves.tsx`](src/kit/waves.tsx)
- Liquid Ether — [`src/kit/liquid-ether.tsx`](src/kit/liquid-ether.tsx)
- Magnetic Target Field — [`src/kit/magnetic-target.tsx`](src/kit/magnetic-target.tsx)
- Particle Constellation — [`src/kit/particles.tsx`](src/kit/particles.tsx)
- Particle Type — [`src/kit/particle-type.tsx`](src/kit/particle-type.tsx)
- Pixel Dissolve — [`src/kit/pixel-reveal.tsx`](src/kit/pixel-reveal.tsx)
- Pixel Snow — [`src/kit/pixel-snow.tsx`](src/kit/pixel-snow.tsx)
- Ripple Pulse — [`src/kit/ripple.tsx`](src/kit/ripple.tsx)
- Shimmer Loader — [`src/kit/shimmer.tsx`](src/kit/shimmer.tsx)
- Shiny Text — [`src/kit/shiny-text.tsx`](src/kit/shiny-text.tsx)
- Signal Flow — [`src/kit/flow-lines.tsx`](src/kit/flow-lines.tsx)
- Sparkle Emission — [`src/kit/sparkles.tsx`](src/kit/sparkles.tsx)
- Split Text — [`src/kit/split-text.tsx`](src/kit/split-text.tsx)
- Spotlight Card — [`src/kit/spotlight-card.tsx`](src/kit/spotlight-card.tsx)
- Star Border — [`src/kit/star-border.tsx`](src/kit/star-border.tsx)
- Text Scramble — [`src/kit/scramble.tsx`](src/kit/scramble.tsx)
- Text Type — [`src/kit/text-type.tsx`](src/kit/text-type.tsx)
- Word Rotate — [`src/kit/word-rotate.tsx`](src/kit/word-rotate.tsx)

</details>

<details>
<summary><b>Widgets</b> (10)</summary>

- Cryo Cooling Unit — [`src/kit/cryo-cooler.tsx`](src/kit/cryo-cooler.tsx)
- Ear Battery — [`src/kit/ear-battery.tsx`](src/kit/ear-battery.tsx)
- Glyph Progress — [`src/kit/glyph-progress.tsx`](src/kit/glyph-progress.tsx)
- Hardware Sensor HUD — [`src/kit/sensor-hud.tsx`](src/kit/sensor-hud.tsx)
- Power Matrix & Battery Hub — [`src/kit/power-matrix.tsx`](src/kit/power-matrix.tsx)
- Smart Lumens Lighting — [`src/kit/smart-lumens.tsx`](src/kit/smart-lumens.tsx)
- Solar Orbit Compass — [`src/kit/solar-compass.tsx`](src/kit/solar-compass.tsx)
- Spatial Audio Studio — [`src/kit/audio-visualizer.tsx`](src/kit/audio-visualizer.tsx)
- Triple Activity Rings — [`src/kit/activity-rings.tsx`](src/kit/activity-rings.tsx)
- Year in Dots — [`src/kit/year-dots.tsx`](src/kit/year-dots.tsx)

</details>

The showcase also ships extra widgets and controls in [`src/components/Kits.tsx`](src/components/Kits.tsx),
[`Kits2.tsx`](src/components/Kits2.tsx), [`Widgets.tsx`](src/components/Widgets.tsx) and [`Widgets2.tsx`](src/components/Widgets2.tsx),
and an animated icon set in [`src/lib/icons.ts`](src/lib/icons.ts).

## Install with npx

The fastest way in — a shadcn-style CLI that copies components straight into your project (you own the code).
Works with **React 18+/19** and **Tailwind CSS v4** on Vite or Next.js.

```bash
npx doto-ui-cli init                      # detect your project, add the Doto tokens + fonts, write doto.json
npx doto-ui-cli add flip-clock dock       # copy components + the helpers they need
npx doto-ui-cli add --all                 # every component
npx doto-ui-cli list                      # all components with one-line descriptions
```

- `init` finds your global stylesheet (the one with `@import "tailwindcss"`), writes `doto.css` beside it and imports it
  (or `--css-mode inline`), installs `clsx`, `tailwind-merge` and `lucide-react` with your package manager, and saves
  `doto.json` (components go to `src/components/doto` by default; change with `--dir`).
- `add` resolves the dependency graph, so shared helpers (`tokens`, `dotfont`, `dots`, `sfx`, `glass`) are copied once into
  `src/components/doto/lib`, with imports rewritten to match. Next.js App Router files get `'use client'` automatically.
- Flags: `--yes` (no prompts), `--overwrite`, `--cwd <dir>`, `--ref <tag|commit>` (pin the registry, default `main`),
  `--registry <path|url>` (use a local or custom `registry.json`), `--skip-install`.
- Light theme: put `data-theme="light"` on `<html>`. Accent: override `--accent`.

Full command and flag reference, Windows notes and troubleshooting: **[docs/cli](https://doto-ui.ahmadraza.cv/docs/cli)**.
Every component's page shows its exact `add` command: **[docs/components](https://doto-ui.ahmadraza.cv/docs/components)**.

Components are served from this repo's [`registry.json`](registry.json) (regenerate with `npm run registry` after changing
`src/kit`). CLI source lives in [`packages/cli`](packages/cli).

## Install with shadcn

Already on [shadcn/ui](https://ui.shadcn.com)? Every component is also a shadcn registry item, so the official
`shadcn` CLI can add it to any project with a `components.json` (run `npx shadcn@latest init` first if needed):

```bash
# by URL
npx shadcn@latest add https://doto-ui.ahmadraza.cv/r/flip-clock.json

# or register the @doto-ui namespace once, then use short names
npx shadcn@latest registry add @doto-ui=https://doto-ui.ahmadraza.cv/r/{name}.json
npx shadcn@latest add @doto-ui/dock
npx shadcn@latest list @doto-ui
```

```jsonc
// components.json (what `registry add` writes)
{
  "registries": {
    "@doto-ui": "https://doto-ui.ahmadraza.cv/r/{name}.json"
  }
}
```

- Files land in `components/doto-ui/` (your `components` alias) with the helpers they import next to them:
  `import FlipClock from "@/components/doto-ui/flip-clock"`.
- The `doto-theme` item comes along automatically: `--doto-*` variables in `:root` (light) and `.dark` (dark), the
  `--color-doto-*` / `--font-dot` theme keys, utility classes, keyframes, and self-hosted fonts
  (`@fontsource-variable/doto`, `inter`, `jetbrains-mono`).
- Tokens are namespaced so they don't clash with shadcn's own `--accent` / `--muted`: use `text-doto-muted`,
  `bg-doto-fg`, `var(--doto-accent)`. Dark mode follows shadcn's `.dark` class.
- Catalog: [`/r/registry.json`](https://doto-ui.ahmadraza.cv/r/registry.json). Generated from `src/kit` by
  `npm run registry:shadcn` (also run by `npm run build`) into `public/r/`.

## Usage

### Option 1 — copy a component

1. Make sure your project uses **React 18+/19** and **Tailwind CSS 4**.
2. Copy the component file from [`src/kit`](src/kit) into your project.
3. Copy the small helpers it imports, if any:
   - [`src/kit/tokens.ts`](src/kit/tokens.ts) — shared colours and easing
   - [`src/kit/dots.tsx`](src/kit/dots.tsx) / [`src/kit/dotfont.ts`](src/kit/dotfont.ts) — dot-matrix primitives
   - [`src/lib/sfx.ts`](src/lib/sfx.ts) — optional synthesised sounds
   - [`src/kit/registry.ts`](src/kit/registry.ts) — only the `KitMeta` type (you can delete the `meta` export instead)
4. Add the fonts and theme variables from [`src/index.css`](src/index.css) (Doto, Inter and JetBrains Mono from Google Fonts, and the `--bg`, `--fg`, `--accent` tokens).
5. Some components use icons from [`lucide-react`](https://lucide.dev) — `npm i lucide-react`.

### Option 2 — clone the whole showcase

```bash
npx degit MrRealORG/doto-ui my-doto-ui   # or: git clone https://github.com/MrRealORG/doto-ui.git
cd my-doto-ui
npm ci
npm run dev       # http://localhost:5173
npm run build     # single-file production build in dist/
```

## Tech stack

- [React 19](https://react.dev) + TypeScript
- [Vite 7](https://vite.dev) (with `vite-plugin-singlefile` for a one-file build)
- [Tailwind CSS 4](https://tailwindcss.com)
- [lucide-react](https://lucide.dev) icons
- Fonts: [Doto](https://fonts.google.com/specimen/Doto), [Inter](https://fonts.google.com/specimen/Inter), [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) via Google Fonts
- Hosted on Cloudflare Workers + R2

## Project structure

```
src/
  kit/          one self-registering component per file (+ registry, tokens, dot font)
  components/   showcase shell: Hero, Nav, Kits, Widgets, CodeDrawer, launch film
  views/        Overview, Icons, Widgets, Components, About pages
  views/docs/   the /docs section (pages, per-component docs generated from registry.json)
  lib/          icon set, code samples, Web Audio sound engine
public/         images, favicon, OG image
packages/cli/   the `doto-ui-cli` npx CLI (init / add / list)
scripts/        registry builders (`npm run registry` → registry.json + registry/doto.css for doto-ui-cli;
                `npm run registry:shadcn` → public/r/*.json for the shadcn CLI), sitemap generator
```

## Contributing

Ideas, bug reports and new components are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md) and the
[contributing guide in the docs](https://doto-ui.ahmadraza.cv/docs/contributing) (how to add a component and run `npm run registry`).

## Credits

Designed and built by **Ahmad Raza (MrReal)** — [ahmadraza.cv](https://ahmadraza.cv) · [GitHub @MrRealORG](https://github.com/MrRealORG) · Team RealHackers.

## Disclaimer

Doto UI is an independent, open-source project **inspired by Nothing OS**. It is not affiliated with, endorsed by,
or sponsored by Nothing Technology Limited. "Nothing" and "Nothing OS" are trademarks of their respective owner.
The name "Doto" refers to the open-source [Doto typeface](https://fonts.google.com/specimen/Doto) the library uses.

## License

[MIT](LICENSE) © 2026 Ahmad Raza
