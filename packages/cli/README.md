# doto-ui-cli

CLI for **[Doto UI](https://doto-ui.ahmadraza.cv)** — dot-matrix React components for Tailwind CSS v4, inspired by Nothing OS.
Copies component source into your project, shadcn-style: you own the code.

```bash
npx doto-ui-cli init                  # set up tokens, fonts, deps and doto.json
npx doto-ui-cli add flip-clock dock   # add components (+ shared helpers, imports rewritten)
npx doto-ui-cli add --all             # everything
npx doto-ui-cli list                  # browse all components
```

**Requirements:** React 18+/19, Tailwind CSS v4 (Vite or Next.js), Node 18+.

| Flag | |
| --- | --- |
| `-y, --yes` | accept defaults, no prompts |
| `-o, --overwrite` | overwrite existing files |
| `-c, --cwd <dir>` | project directory |
| `-a, --all` | (add) every component |
| `--dir <path>` | (init) components directory, default `src/components/doto` |
| `--css <path>` / `--css-mode file\|inline` | (init) global stylesheet and how tokens are added |
| `--ref <git-ref>` | pin the registry to a tag/commit (default `main`) |
| `--registry <path\|url>` | use a local or custom `registry.json` |
| `--skip-install` | don't install npm dependencies |

Light theme: `data-theme="light"` on `<html>`. Accent colour: override `--accent`.

**Docs:** https://doto-ui.ahmadraza.cv/docs · CLI reference: https://doto-ui.ahmadraza.cv/docs/cli

Source & issues: https://github.com/MrRealORG/doto-ui · MIT © 2026 Ahmad Raza
