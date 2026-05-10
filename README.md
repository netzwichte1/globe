# @globe/react

A visually stunning 3D globe React component with beautiful defaults.

Built on [Three.js](https://threejs.org/) and [React Three Fiber](https://r3f.docs.pmnd.rs/), with day/night Earth textures, atmospheric Fresnel glow, animated arcs, and labeled points — production-ready out of the box.

## Features

- **Beautiful defaults** — drop it in, it looks great. No configuration required.
- **Day/night Earth** — high-resolution textures with smooth fade-in.
- **Atmospheric glow** — physically-inspired Fresnel rim shader.
- **Animated arcs** — draw connections between coordinates, with `once`, `loop`, or `fade` modes.
- **Labeled points** — pin cities or markers with HTML overlay labels on hover.
- **Auto-rotate** — rotates by default, pauses on interaction, resumes after a short delay.
- **Accessible** — keyboard interactions and `aria-label` support, with a `fallback` slot for WebGL-less environments.
- **Tree-shakeable ESM + CJS** — ships both formats with full TypeScript types.

## Installation

```bash
npm install @globe/react three @react-three/fiber @react-three/drei @react-three/postprocessing
```

Peer dependencies: React 18+, Three.js 0.150+, R3F 8+, drei 9+, postprocessing 2+.

## Quick start

```tsx
import { Globe, Arc, Point } from '@globe/react'

export function App() {
  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <Globe autoRotate atmosphere quality="high">
        <Arc
          from={{ lat: 40.7, lng: -74 }}
          to={{ lat: 51.5, lng: -0.1 }}
          color="#00d4ff"
          mode="loop"
        />
        <Point lat={35.6} lng={139.7} label="Tokyo" />
      </Globe>
    </div>
  )
}
```

## API

### `<Globe>`

| Prop | Type | Default | Description |
|---|---|---|---|
| `autoRotate` | `boolean` | `false` | Auto-rotate the globe; pauses on user interaction and resumes after 3s. |
| `atmosphere` | `boolean` | `true` | Render the atmospheric Fresnel glow. |
| `backgroundColor` | `string` | `#000011` | Scene background color. |
| `atmosphereColor` | `string` | `#4488ff` | Atmosphere glow color. |
| `quality` | `"high" \| "low"` | `"high"` | `"high"` enables bloom post-processing. |
| `aria-label` | `string` | `"Interactive 3D globe"` | Screen-reader label. |
| `fallback` | `ReactNode` | — | Rendered when WebGL is unavailable. |
| `dayTextureUrl` | `string` | bundled | Override the day Earth texture. |
| `nightTextureUrl` | `string` | bundled | Override the night Earth texture. |
| `style`, `className` | — | — | Container styling. |

### `<Arc>`

| Prop | Type | Default | Description |
|---|---|---|---|
| `from` | `{ lat, lng }` | — | Start coordinate. |
| `to` | `{ lat, lng }` | — | End coordinate. |
| `color` | `string` | `#00d4ff` | Arc color. |
| `animate` | `boolean` | `true` | Draw-on animation. |
| `mode` | `"once" \| "loop" \| "fade"` | `"once"` | Animation mode. |
| `width` | `number` | `1.5` | Line width. |

### `<Point>`

| Prop | Type | Default | Description |
|---|---|---|---|
| `lat`, `lng` | `number` | — | Position. |
| `color` | `string` | `#ff6b35` | Point color. |
| `size` | `number` | `0.02` | Point size. |
| `label` | `ReactNode` | — | HTML overlay shown on hover. |

### `useGlobe()`

Hook for accessing the globe context inside child components:

```ts
const { radius, latLngToVector3 } = useGlobe()
```

Useful for placing custom 3D elements at lat/lng positions on the globe surface.

## Repository layout

This is a monorepo:

```
packages/globe   # The @globe/react package
apps/demo        # Vite demo app
```

### Develop

```bash
npm install
npm run dev      # starts apps/demo
npm run build    # builds packages/globe
npm test         # runs vitest in packages/globe
```

## License

MIT
