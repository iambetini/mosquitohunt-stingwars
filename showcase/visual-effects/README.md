# Visual Effects Without the Hiccups

**File:** [`effects.js`](effects.js)

Every swat in The Sting Wars should feel satisfying: a splat in the mosquito's colour, a burst of glow, an expanding ring, flying sparks and a rising "+30" or "CRIT!". A busy round can trigger hundreds of these effects a minute, so they have to be beautiful **and** cheap.

## Anatomy of a Kill

When a mosquito is swatted, `killBurst()` layers several effects at once:

| Layer | What it does |
|---|---|
| **Splat** | A randomly rotated splat in the mosquito's colour that pops out, lingers, then fades |
| **Glow** | A soft additive glow that swells and fades |
| **Ring** | A shock ring that expands outward |
| **Sparks** | 12 sparks (18 for Golden, 26 for big kills) that fly out in random directions |
| **Sparkles** | Extra golden sparkles that float upward for Golden mosquitoes |

Additive blending makes the glows and sparks brighten whatever is behind them, which gives the hunt its neon, glowing look.

## The Secret: Object Pooling

Creating and destroying images on every kill makes the browser's garbage collector kick in, and that causes visible hitches mid-hunt. So effects are **recycled**:

```mermaid
flowchart LR
    N["Effect needed"] --> P{"Spare one<br/>in the pool?"}
    P -- Yes --> R["Reuse it<br/>(reset position, size, colour)"]
    P -- No --> C["Create a new one"]
    R --> A["Animate"]
    C --> A
    A --> D["Animation done:<br/>hide it and return it to the pool"]
```

- Effect images are pooled by type, up to 80 of each.
- Floating text is pooled by style. Each text has its own canvas and texture, so recreating them is especially costly.
- Pools safely skip anything left over from a previous round.

## Tuned for Every Phone

On **Low** graphics quality (see [Adaptive Graphics Quality](../performance/README.md)), kills throw 60% fewer sparks. The effect still reads clearly, at a fraction of the cost.

## Signature Gold Text

Big moments use a custom gold text style: a vertical gradient from pale gold to deep orange with a dark outline, drawn straight onto the text's canvas. It's used for banners like **"WAVE 4!"**, which pop in with a springy "back" ease, then rise and fade.

---

© Greenman Environmental Innovations. All rights reserved. Shown for viewing and learning only. See [LICENSE](../../LICENSE).
