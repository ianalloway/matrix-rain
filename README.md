# @ianalloway/matrix-rain

Matrix-style digital rain animation for React — HiDPI/retina support, auto-pause when tab is hidden, respects `prefers-reduced-motion`. **Zero runtime dependencies** (React is a peer).

[![CI](https://github.com/ianalloway/matrix-rain/actions/workflows/ci.yml/badge.svg)](https://github.com/ianalloway/matrix-rain/actions/workflows/ci.yml)
[![npm](https://img.shields.io/badge/npm-not%20yet%20published-lightgrey?logo=npm)](#install)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![React](https://img.shields.io/badge/React-18%2B-61dafb?logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178c6?logo=typescript)](https://www.typescriptlang.org)
[![Zero dependencies](https://img.shields.io/badge/dependencies-zero-16c784)](#features)

**[Open the Matrix rain playground](https://ianalloway.github.io/matrix-rain/)** to preview the React component, change its colors and alphabet, and copy the JSX for your own page.

## Install

> **npm publish pending** — [`@ianalloway/matrix-rain`](https://www.npmjs.com/package/@ianalloway/matrix-rain) is **not** on the registry yet (the unscoped [`matrix-rain`](https://www.npmjs.com/package/matrix-rain) name belongs to an unrelated CLI). Install from GitHub until publish:

```bash
npm install github:ianalloway/matrix-rain
# or: yarn add ianalloway/matrix-rain
```

Homepage: [github.com/ianalloway/matrix-rain](https://github.com/ianalloway/matrix-rain). `dist/` is gitignored; the `prepare` script rebuilds on install. From a checkout: `npm install && npm run build`.

## Usage

```tsx
import MatrixRain from '@ianalloway/matrix-rain';

function App() {
  return (
    <div>
      <MatrixRain />
      <YourContent />
    </div>
  );
}
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `fit` | `'viewport'` \| `'parent'` | `'viewport'` | Fill the viewport or size the rain to a positioned parent, including after layout changes |
| `fontSize` | `number` | `13` | Font size in CSS pixels, at least 1. Smaller or non-finite values use 13. |
| `maxDpr` | `number` | `2` | Device pixel ratio cap (prevents 3x/4x perf cost) |
| `leadColor` | `string` | `'200, 255, 200'` | RGB triplet for lead character |
| `trailColor` | `string` | `'0, 200, 70'` | RGB triplet for trail characters |
| `accentColor` | `string` | `'0, 210, 210'` | RGB triplet for occasional accent |
| `trailFade` | `number` | `0.6` | Trail fade (0..1) |
| `accentProbability` | `number` | `0.03` | Chance of accent color per character |
| `opacity` | `number` | `0.16` | Canvas CSS opacity |
| `className` | `string` | `'matrix-rain'` | CSS class for the canvas |
| `style` | `CSSProperties` | `{}` | Inline style override |
| `respectReducedMotion` | `boolean` | `true` | Honor `prefers-reduced-motion` |
| `pauseWhenOffscreen` | `boolean` | `true` | Freeze the animation while the canvas is outside the viewport and resume when it scrolls back into view. Requires browser support for IntersectionObserver. |
| `maxFps` | `number` | `35` | Frame rate cap |
| `speed` | `number` | `1` | Global fall-speed multiplier |
| `characters` | `string` | Binary digits and katakana | Alphabet for random rain glyphs, sampled by Unicode code point. An empty string restores the default. |
| `messages` | `string[]` | — | Optional short strings that occasionally fall as highlighted glyph runs |
| `messageProbability` | `number` | `0.06` | Chance a resetting column becomes a message column (when `messages` is set) |
| `messageColor` | `string` | same as `leadColor` | RGB triplet for message glyph runs |

## Examples

### Custom colors (cyberpunk pink/cyan)

```tsx
<MatrixRain
  leadColor="255, 100, 200"
  trailColor="255, 50, 150"
  accentColor="0, 255, 255"
/>
```

### Custom alphabet

For binary rain, use `<MatrixRain characters="01" />`. The alphabet controls the background glyphs and can be combined with highlighted messages.

### Message rain

Inject short strings that occasionally drop as highlighted columns amid the normal rain. Omit `messages` (or pass an empty list) for classic random rain only. When `prefers-reduced-motion` is honored, the canvas stays blank — no animated injection.

```tsx
<MatrixRain
  messages={['SHIP IT', 'CLV', '0x']}
  messageProbability={0.1}
  messageColor="180, 255, 220"
  speed={1.2}
/>
```

### Behind a hero section

```tsx
<section style={{ position: 'relative', minHeight: 240 }}>
  <MatrixRain fit="parent" opacity={0.3} />
  <h1>Welcome to the Grid</h1>
</section>
```

### Disable reduced-motion handling (for testing)

```tsx
<MatrixRain respectReducedMotion={false} />
```

## Features

- **HiDPI/retina** — Canvas backing store scales by `devicePixelRatio` (capped at 2x) for crisp rendering on all displays.
- **Battery friendly** — Animation starts only in a visible tab, pauses when hidden, and resumes when visible.
- **Accessible** — The decorative canvas is hidden from assistive technology. Changes to `prefers-reduced-motion` take effect immediately: enabling it clears the canvas and stops the loop; disabling it resumes animation when the tab is visible.
- **Message rain** — Optional `messages` prop injects short highlighted glyph runs without changing default behavior.
- **Performant** — Frame rate capped at 35fps, requestAnimationFrame for smooth animation.
- **Zero runtime dependencies** — Pure React (peer) + browser Canvas 2D API. No animation libraries.

## Development

```bash
npm install
npm test           # rendering and animation lifecycle tests (Vitest)
npm run typecheck  # validate TypeScript source and tests
npm run build      # produces dist/
npm run dev        # watch mode
```

The ESM and CommonJS bundles share the declarations in `dist/index.d.ts`. Run `npm pack --dry-run` to inspect the files that ship.

## License

MIT © [Ian Alloway](https://ianalloway.xyz)
