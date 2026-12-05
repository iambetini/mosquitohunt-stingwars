# A Living Swamp

**File:** [`environment.js`](environment.js)

The hunt doesn't take place on a flat background. It's set in a swamp that breathes: vines sway, carnivorous plants snap, fog drifts over the water and fireflies blink in the dark.

## Layer by Layer

```mermaid
flowchart TB
    F["Fireflies: blinking and drifting (front)"] --- G["Drifting fog over the water"]
    G --- P["Snapping carnivorous plants and reeds"]
    P --- V["Vines swaying from the top corners"]
    V --- B["Painted swamp background (back)"]
```

| Element | Animation |
|---|---|
| **Background** | A hand-painted swamp scaled to cover any screen shape, slightly darkened so mosquitoes stand out |
| **Fog** | Two translucent layers drifting slowly in opposite directions (9 and 12 seconds per sway) |
| **Vines** | Gently swing back and forth from the top corners, each at its own pace |
| **Carnivorous plants** | Sway constantly and **snap** at random every 2 to 4 seconds: a quick squash toward the mouth |
| **Fireflies** | 34 glowing dots that pulse and wander, each with its own random timing |

Every motion uses smooth "sine" easing and slightly different timings, so nothing moves in lockstep and the scene feels natural rather than mechanical.

## The Swamp Changes as You Progress

The player's **Hunter Level** decides the time of day: morning, midday, sunset or night. Plants, vines and fog are tinted to match each painting, so they always blend in. **Boss Raid** has its own darker, stormier swamp.

## Built for Every Phone

- **Fog is skipped on Low quality.** Two big see-through layers across the whole screen are the most expensive thing to draw on a slow phone, so they're the first to go.
- **Fewer fireflies on Low:** 12 instead of 34.
- **Always has a fallback.** If the painted art hasn't loaded, the game draws a simpler vector swamp instead of showing an empty screen.

---

© Greenman Environmental Innovations. All rights reserved. Shown for viewing and learning only. See [LICENSE](../../LICENSE).
