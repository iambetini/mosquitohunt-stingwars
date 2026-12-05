# Music Synthesised Live

**File:** [`music.js`](music.js)

The Sting Wars has three original music tracks, and **not one of them is an audio file**. Every note is generated in the browser while you play, using the Web Audio API. The game downloads zero bytes of music.

## Three Moods

| Track | Tempo | Chords (A minor) | Feel |
|---|---|---|---|
| **Menu** | 92 BPM | Am · Fmaj7 · C · Em | Calm swamp: warm pads, gentle arpeggios, crickets and the odd frog |
| **Hunt** | 126 BPM | Am · F · Dm · E | Driving: kick, snare, a grooving saw bass and a melody that joins on every second loop |
| **Boss** | 138 BPM | Am · Am · F · E | Heavier: extra kicks, snare fills and a sweeping noise riser |

Each track is just a tempo, a chord progression and one small `step()` function that decides what plays on each 16th note. Kicks, snares, hi-hats, pads and tones come from a tiny synth toolkit shared with the game's sound effects.

## Never Stutters: Look-Ahead Scheduling

JavaScript timers aren't precise enough to play music directly, and a busy frame can delay them. So the music uses a classic audio-programming technique:

```mermaid
flowchart LR
    T["Timer wakes<br/>every 25 ms"] --> Q{"Notes queued<br/>120 ms ahead?"}
    Q -- No --> S["Schedule the next 16th note<br/>on the audio clock"]
    S --> Q
    Q -- Yes --> W["Sleep until<br/>the next wake-up"]
```

- Notes are booked on the **audio hardware's clock**, which is sample-accurate, about 120 ms before they play.
- A lightweight timer tops the queue up every 25 ms.
- If the game ever stalls, the music **catches up cleanly** instead of blasting a burst of late notes.

## Small Details That Matter

- **Smooth transitions.** Switching tracks fades the old one out and the new one in, so menu-to-hunt changes feel seamless.
- **Respectful of the device.** When the player switches tabs or apps, audio is suspended, saving battery, and it resumes when they return.
- **A living swamp.** The menu track uses randomness, such as crickets that chirp 35% of the time and frogs that croak 18% of the time, so it never sounds exactly the same twice.

---

© Greenman Environmental Innovations. All rights reserved. Shown for viewing and learning only. See [LICENSE](../../LICENSE).
