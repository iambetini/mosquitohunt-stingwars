# A Smart Start-Up Clip

**File:** [`bootClip.js`](bootClip.js)

When The Sting Wars opens, players see the hunter zapping a giant mosquito while the game loads. It looks simple, but it's carefully designed to **never slow the player down** and to respect every device and preference.

## Showing Something Instantly

The clip's setup code is placed **directly inside the page** and runs before the rest of the game has even downloaded. The very first frame appears the moment the page opens, so players never stare at a blank screen.

Because it runs that early, the code is deliberately self-contained, with no imports and plain, widely supported JavaScript.

## Deciding What to Show

```mermaid
flowchart TB
    S["Page opens:<br/>first frame shown instantly"] --> RM{"Reduced motion<br/>or data saver on?"}
    RM -- Yes --> ST["Keep the still image<br/>(loading bar follows real progress)"]
    RM -- No --> D{"First visit today?"}
    D -- Yes --> P1["Play the full clip"]
    D -- No --> R{"Game already loaded<br/>before the clip starts?"}
    R -- Yes --> G["Go straight into the game"]
    R -- No --> P2["Play the clip with<br/>Tap to skip once ready"]
```

- **First visit of the day:** the full clip plays, as a little welcome.
- **Later visits:** on a fast connection, players go straight in. Otherwise the clip plays, and **"Tap to skip"** appears as soon as the game is ready.
- **Reduced motion or data saver:** the clip isn't played or downloaded. A still image stays up instead.

## Built to Fail Gracefully

- **Two video formats.** The browser picks **AV1**, which is small and modern, and falls back to **H.264**, which works everywhere.
- **Autoplay blocked, or the video fails to load?** The game notices and quietly falls back to the still image. Loading is never stuck waiting for a video.
- **Skipping really stops it.** When the clip is skipped, its download is cancelled too, so it doesn't keep using the player's data in the background.
- **The loading bar fills with the clip** while it plays (a syringe in the game's art style), so waiting feels like part of the show.

---

© Greenman Environmental Innovations. All rights reserved. Shown for viewing and learning only. See [LICENSE](../../LICENSE).
