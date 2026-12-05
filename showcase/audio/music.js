/*
 * Excerpt from Mosquito Hunt: The Sting Wars.
 * Copyright (c) Greenman Environmental Innovations (RC-9191629). All rights reserved.
 * Shown for viewing and learning only. Not licensed for reuse. See LICENSE.
 * Curated for illustration: this is not the complete production source code.
 */

// Background music: three original tracks, synthesised live and scheduled a
// little ahead of time so they never stutter. music.play("menu" | "hunt" | "boss").
import { audio, buses, hat, kick, midi, noise, pad, snare, tone } from "./audio.js";

// Chords in A minor: bass root and chord tones (MIDI note numbers).
const CH = {
  Am: { root: 45, notes: [57, 60, 64] },
  F: { root: 41, notes: [53, 57, 60] },
  Fmaj7: { root: 41, notes: [53, 57, 60, 64] },
  Dm: { root: 38, notes: [50, 53, 57] },
  E: { root: 40, notes: [52, 56, 59] },
  C: { root: 36, notes: [48, 52, 55] },
  Em: { root: 40, notes: [52, 55, 59] },
};

const BASS_GROOVE = [1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1];
const HOOK = { 0: { 0: 76, 3: 74, 6: 72, 10: 69 }, 2: { 0: 77, 3: 76, 6: 74, 10: 76, 13: 79 } };

const TRACKS = {
  // Calm swamp theme for the menus.
  menu: {
    bpm: 92,
    bars: ["Am", "Fmaj7", "C", "Em"],
    step(out, t, s, ch, beat) {
      const i = s % 16;
      if (i === 0) pad(out, t, ch.notes, beat * 16 * 1.05, 0.03);
      if (i === 0 || i === 10) tone(out, t, { freq: midi(ch.root), dur: 0.5, type: "sine", vol: 0.16 });
      if (i % 2 === 0) {
        const arp = [...ch.notes, ...ch.notes.map((n) => n + 12)];
        tone(out, t, { freq: midi(arp[(i / 2) % arp.length]), dur: 0.35, type: "triangle", vol: 0.035, filter: 2400 });
      }
      if (i % 4 === 2) hat(out, t, 0.03);
      // Swamp life: crickets and the odd frog.
      if (i === 4 && Math.random() < 0.35) for (let k = 0; k < 3; k++) tone(out, t + k * 0.07, { freq: 4200, dur: 0.04, type: "sine", vol: 0.012 });
      if (i === 12 && Math.random() < 0.18) tone(out, t, { freq: 190, slide: 0.55, dur: 0.22, type: "square", vol: 0.03, filter: 500 });
    },
  },
  // Driving hunt theme.
  hunt: {
    bpm: 126,
    bars: ["Am", "F", "Dm", "E"],
    step(out, t, s, ch, beat) {
      const i = s % 16, bar = Math.floor(s / 16) % 4, loop = Math.floor(s / 64);
      if (i % 4 === 0) kick(out, t, 0.75);
      if (i === 4 || i === 12) snare(out, t, 0.28);
      if (i % 4 === 2) hat(out, t, 0.09, i === 14);
      if (bar === 3 && i >= 13) snare(out, t, 0.12);
      if (BASS_GROOVE[i]) tone(out, t, { freq: midi(ch.root + (i === 6 || i === 14 ? 12 : 0)), dur: beat * 0.9, type: "sawtooth", vol: 0.11, filter: 650 });
      if (i % 2 === 0) {
        const pat = [0, 1, 2, 1];
        tone(out, t, { freq: midi(ch.notes[pat[(i / 2) % 4]] + 12), dur: 0.09, type: "square", vol: 0.03, filter: 2600 });
      }
      const note = loop % 2 === 1 && HOOK[bar]?.[i];
      if (note) tone(out, t, { freq: midi(note), dur: beat * 2.6, type: "triangle", vol: 0.07, attack: 0.01 });
    },
  },
  // Heavier boss theme.
  boss: {
    bpm: 138,
    bars: ["Am", "Am", "F", "E"],
    step(out, t, s, ch, beat) {
      const i = s % 16, bar = Math.floor(s / 16) % 4;
      if (i % 4 === 0 || i === 10) kick(out, t, 0.85);
      if (i === 4 || i === 12) snare(out, t, 0.32);
      if (bar === 3 && i >= 8 && i % 2 === 0) snare(out, t, 0.16);
      hat(out, t, i % 2 ? 0.05 : 0.08);
      tone(out, t, { freq: midi(ch.root), dur: beat * 0.8, type: "square", vol: 0.07, filter: 900 });
      if (i === 0 || i === 6) for (const n of ch.notes) tone(out, t, { freq: midi(n + 12), dur: 0.18, type: "sawtooth", vol: 0.03, filter: 1800 });
      if (i === 15) noise(out, t, { dur: 0.25, vol: 0.06, type: "bandpass", freq: 1200, sweep: 4 });
    },
  },
};

class Music {
  constructor() {
    this.current = null; // { name, gain, step, next, timer }
    document.addEventListener("visibilitychange", () => {
      const c = audio();
      if (!c) return;
      if (document.hidden) c.suspend().catch(() => {});
      else if (this.current) c.resume().catch(() => {});
    });
  }

  get playing() {
    return this.current?.name ?? null;
  }

  play(name) {
    if (this.current?.name === name) return;
    const c = audio(), b = buses();
    if (!c || !b || !TRACKS[name]) return;
    this.stop(0.6);
    const track = TRACKS[name];
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.0001, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(1, c.currentTime + 0.6);
    gain.connect(b.music);
    const beat = 60 / track.bpm / 4; // one 16th note
    const cur = { name, gain, step: 0, next: c.currentTime + 0.08 };
    // Schedule notes ~120 ms ahead; a timer tops the queue up every 25 ms.
    cur.timer = setInterval(() => {
      if (c.state !== "running") return;
      while (cur.next < c.currentTime + 0.12) {
        const ch = CH[track.bars[Math.floor(cur.step / 16) % track.bars.length]];
        try { track.step(gain, cur.next, cur.step, ch, beat); } catch {}
        cur.step++;
        cur.next += beat;
      }
      // Catch up after a stall instead of playing a burst of late notes.
      if (cur.next < c.currentTime) cur.next = c.currentTime + 0.05;
    }, 25);
    this.current = cur;
  }

  stop(fade = 0.4) {
    const cur = this.current;
    if (!cur) return;
    this.current = null;
    clearInterval(cur.timer);
    const c = audio();
    cur.gain.gain.cancelScheduledValues(c.currentTime);
    cur.gain.gain.setTargetAtTime(0.0001, c.currentTime, fade / 4);
    setTimeout(() => cur.gain.disconnect(), fade * 1000 + 300);
  }
}

export const music = new Music();
