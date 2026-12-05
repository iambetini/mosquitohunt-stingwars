# Architecture Overview

How Mosquito Hunt: The Sting Wars is put together, at a high level.

> This page describes the shape of the system and the ideas behind it. It deliberately leaves out configuration, internal names and security details.

## The Big Picture

The Sting Wars is a single web app. It runs in any modern browser and also inside Telegram as a Mini App, so players can jump in from a chat without installing anything.

```mermaid
flowchart LR
    Player([Player])
    CDN[Static hosting<br/>global CDN]
    App[Web app<br/>React + Phaser]
    Rules{{Shared game rules}}
    API[Server functions]
    DB[(Cloud database)]

    Player --> App
    CDN -- delivers --> App
    App -- reads own profile --> DB
    App -- every change goes through --> API
    API -- checks and saves --> DB
    Rules -. same code .-> App
    Rules -. same code .-> API
```

## Key Design Decisions

### 1. Two engines, each doing what it's best at

| Layer | Technology | Responsible for |
|---|---|---|
| Screens and menus | **React** | Lobby, upgrades, tasks, learning, profile, squads |
| The hunt itself | **Phaser** | Real-time gameplay: mosquitoes, effects, HUD, bosses |

The Phaser engine is **only downloaded when a round starts**. Menus open fast, and the heavier game engine loads in the background when it's needed.

### 2. The server has the final say

Players can **read** their own data, but they can't change it directly. Every action that matters, such as finishing a round, buying an upgrade or claiming a reward, is sent to the server. The server applies the game's rules and saves the result.

This keeps the game fair: what the player's device claims and what the player actually earns are two separate things.

```mermaid
sequenceDiagram
    participant P as Player's device
    participant S as Server
    participant D as Database

    P->>S: Start a round
    S->>D: Open the round
    S-->>P: Round started
    Note over P: Player hunts mosquitoes<br/>(all gameplay runs on the device)
    P->>S: Finish the round, with a record of what happened
    S->>S: Recompute the result using the game rules
    S->>D: Save rewards and progress
    S-->>P: Final result
```

### 3. One set of rules, shared by both sides

The game's rules (modes, waves, upgrades, progression) live in **one shared module**. The same code runs on the player's device, for instant feedback, and on the server, for the official result. Client and server can't drift apart, and a rule change happens in one place.

### 4. Built for phones on any connection

Many players are on mid-range phones and mobile data, so performance is a feature:

- **Adaptive graphics quality.** The hunt measures its own frame rate and gently steps the quality down on slower phones, without the player having to touch a setting.
- **Painted art in one texture atlas.** All the hunt's hand-painted pieces are packed into a single WebP image, so they load in one request and draw quickly.
- **Modern video with fallbacks.** The start-up clip ships in AV1 with an H.264 fallback, and it's replaced by a still image when the player has reduced motion or data saver turned on.
- **Music synthesised live.** Background music is generated in the browser with the Web Audio API instead of being downloaded as audio files.
- **Long-lived caching.** Game assets are fingerprinted and cached by the browser, so returning players load almost nothing.
- **Bundled font.** The game's font ships with the app, so there's no extra request to a font service.

### 5. Learning built in

Alongside the hunt, a **Learn** section turns mosquito facts and prevention tips into quizzes, puzzles and challenges. That section is the heart of the project's mission.

## Technology Stack

| Area | Choice |
|---|---|
| Game engine | Phaser |
| User interface | React |
| Build tooling | Vite |
| Hosting | Firebase Hosting |
| Database | Cloud Firestore |
| Server logic | Cloud Functions (Node.js) |
| Platforms | Web browsers and Telegram Mini App |

---

Questions about any of this? Ask in the repository's **Discussions** tab.
