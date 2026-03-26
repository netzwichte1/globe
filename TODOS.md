# TODOS

## Pre-publish

- [ ] **Decide package name** — Check npm availability for `@globe/react`, `react-globe-viz`, `globe-three`, or similar. Must be resolved before the npm publish GitHub Action can be configured. Blocked by: nothing. Just needs 5 minutes on npmjs.com.

- [ ] **Texture import fallback** — If the bundled 1K earth texture fails to load (corrupt import, bundler incompatibility), Earth.tsx currently has no fallback — it renders a blank white sphere. Implement a gradient material fallback (blue-to-dark sphere) that activates on texture load error. This is a critical gap from the failure mode analysis.

- [ ] **Demo page docs content spec** — Define which code examples appear below the fold on the demo page, in what order, and with what live previews. Suggested order: (1) Basic usage (minimal `<Globe><Arc /></Globe>`), (2) Custom colors (atmosphere, arc, point overrides), (3) Dynamic data (adding/removing arcs on a timer), (4) Quality modes (high vs low), (5) Full API reference table. Each example should be a live preview with editable code. Without this spec, the implementer will guess at content order. From design review.

## Pre-v2

- [ ] **Define public API contract** — Before building the v2 theme system, document which props/values are public API vs internal implementation details. Specifically: emissive intensity values, bloom threshold, shader uniforms, and material references. Users who access these undocumented internals will break on v2. Consider using TypeScript module boundaries (no direct Three.js object exports) to enforce this.
