# Adaptive Graphics Quality

**File:** [`quality.js`](quality.js)

Many Sting Wars players are on mid-range phones. A swamp full of glowing mosquitoes, particles and painted art can look stunning on a flagship phone and stutter on an older one. Rather than asking players to dig through settings, the game **tunes itself**.

## How It Works

```mermaid
flowchart LR
    A["Round starts at<br/>saved quality<br/>(High the first time)"] --> B[Measure frame rate<br/>for 5 seconds of play]
    B --> C{Average<br/>40 FPS or more?}
    C -- Yes --> D[Keep current quality]
    C -- No --> E[Step down one level<br/>High → Medium → Low]
    E --> F[Remembered for<br/>the next round]
```

1. **Measure.** During the first five seconds of each hunt, the game counts frames and works out the average frame rate.
2. **Decide.** If the average is below 40 frames per second, quality steps down **one level only**.
3. **Remember.** The new level is saved on the device, so the next round starts at the right level straight away.

## Three Levels, Gentle Steps

| Level | Sharpness | Effects |
|---|---|---|
| **High** | Up to 2× the screen's pixel density | All effects |
| **Medium** | Up to 1.5× | All effects kept |
| **Low** | 1× | Fewer particles |

The key idea is to **step down gently**. A phone that's slightly too slow first loses a little sharpness, which is hard to notice, and keeps every effect. Only if it still can't keep up does it drop to Low and trim particles. Players get the best look their phone can actually handle.

## Small Details That Matter

- **The player stays in control.** In Settings, players can choose **Auto**, **High** or **Low**. Auto adjustments only happen in Auto mode, and switching back to Auto starts measuring again from High.
- **It never crashes the game.** Saving the setting is wrapped so it fails quietly in private browsing modes where device storage is blocked.
- **Screen shake too.** The same file holds the player's screen-shake preference for big hits, because comfort is part of performance.
- **Small and focused.** The whole system is a few short functions with no dependencies, used by the game engine at start-up and by the hunt while it measures.

---

© Greenman Environmental Innovations. All rights reserved. Shown for viewing and learning only. See [LICENSE](../../LICENSE).
