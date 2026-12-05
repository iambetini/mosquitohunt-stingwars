# Flapping Wings with Pure SVG and CSS

**File:** [`FlapMosquito.jsx`](FlapMosquito.jsx)

The menus are full of painted mosquitoes buzzing with life, and they don't use the game engine, video or sprite sheets. Each one is a tiny React component: **one body image, one wing image used twice**, and a few lines of CSS.

## How a Mosquito Is Built

```mermaid
flowchart LR
    W1["Back wing<br/>(darker, smaller, steeper angle)"] --> M["SVG mosquito"]
    B["Painted body<br/>(no wings)"] --> M
    W2["Front wing"] --> M
```

1. **Body:** the painted body, drawn without wings.
2. **Back wing:** the wing image at 88% size, darkened to 72% brightness to suggest depth, set at a steeper angle and drawn *behind* the body.
3. **Front wing:** the same wing image at full size, drawn *in front of* the body.

Both wings are pinned at the mosquito's **shoulder**. Each mosquito type has its own rig data saying exactly where the shoulder is on the body and where the wing's root is on the wing image, so the wings attach perfectly for every species.

## The Flap

The flapping is a single CSS animation:

```css
.flap-wing { transform: rotate(var(--a)); animation: wing-flap 0.084s ease-in-out infinite alternate; }
.flap-wing.back { filter: brightness(0.72); animation-delay: -0.018s; }
@keyframes wing-flap {
  from { transform: rotate(var(--a)) scaleY(1); }
  to   { transform: rotate(calc(var(--a) - 10deg)) scaleY(0.18); }
}
@media (prefers-reduced-motion: reduce) { .flap-wing { animation: none; } }
```

- **Squash, don't spin.** The wing squashes onto its root (`scaleY` down to 18%) while tilting slightly. Each stroke takes just 84 milliseconds, so the eye reads it as a fast, buzzing wingbeat.
- **Offset timing.** The back wing runs slightly out of step with the front one, so the motion feels organic.
- **Accessible.** Players who ask their device for reduced motion get still wings.

## Why This Approach

- **Tiny:** the same two images serve every pose, with no frames to download.
- **Sharp at any size:** the SVG scales to fill its container.
- **No JavaScript per frame:** the browser runs the animation itself, so the game's code isn't involved in every flap.

---

© Greenman Environmental Innovations. All rights reserved. Shown for viewing and learning only. See [LICENSE](../../LICENSE).
