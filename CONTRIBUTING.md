# Contributing to Doto UI

Thanks for wanting to help! Doto UI is a small, design-led project, so a little context goes a long way.

## Ground rules

- **Keep the language consistent:** monochrome surfaces, one accent colour (`var(--accent)`), dot-matrix details, smooth spring-like motion.
- **One component, one file.** New components live in `src/kit/<name>.tsx`, export a default demo component and a `meta` object (see `src/kit/registry.ts` for the `KitMeta` type). The showcase picks them up automatically.
- **No heavy dependencies.** Prefer React + Tailwind + CSS/canvas. `lucide-react` is fine for icons.
- **Original work only.** Don't paste code, artwork or fonts you don't have the rights to share under MIT.
- **Accessibility matters:** keyboard support, `aria-*` labels and `prefers-reduced-motion` where motion is heavy.

Step-by-step guide to adding a component (with `npm run registry`): https://doto-ui.ahmadraza.cv/docs/contributing

## Getting started

```bash
git clone https://github.com/MrRealORG/doto-ui.git
cd doto-ui
npm ci
npm run dev
```

Before opening a pull request:

```bash
npx tsc --noEmit -p .
npm run build
```

## Pull requests

1. Fork the repo and create a branch: `feat/<component-name>` or `fix/<issue>`.
2. Keep PRs focused — one component or fix per PR.
3. Add a screenshot or short GIF of the component in the PR description.
4. Describe what changed and why.

## Reporting bugs / ideas

Open an [issue](https://github.com/MrRealORG/doto-ui/issues) with the browser, device and steps to reproduce, or describe the component you'd like to see.

By contributing, you agree that your contributions are licensed under the MIT License.
