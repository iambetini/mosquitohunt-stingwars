/*
 * Excerpt from Mosquito Hunt: The Sting Wars.
 * Copyright (c) Greenman Environmental Innovations (RC-9191629). All rights reserved.
 * Shown for viewing and learning only. Not licensed for reuse. See LICENSE.
 * Curated for illustration: this is not the complete production source code.
 */

import * as Phaser from "phaser";
import { addArt, ART_SCALE, MOSQUITO_COLORS } from "../art.js";
import { DEPTH } from "./environment.js";

const FONT = '"Luckiest Guy", sans-serif';
// Art textures are stored at ART_SCALE x; tweened sizes go through this.
export const sz = (v) => v / ART_SCALE;
const ADD = () => Phaser.BlendModes.ADD;

export function makeText(scene, x, y, str, size, color, opts = {}) {
  const t = scene.add.text(x, y, str, {
    fontFamily: FONT, fontSize: `${size}px`, color, resolution: opts.res ?? scene.dpr * 1.15,
    stroke: opts.stroke ?? "#000", strokeThickness: opts.strokeThickness ?? 0,
    padding: { x: 12, y: 12 }, align: opts.align ?? "center",
  }).setOrigin(opts.ox ?? 0.5, opts.oy ?? 0.5);
  if (opts.glow) t.setShadow(0, 0, opts.glow, opts.glowBlur ?? 10, false, true);
  return t;
}

export function goldText(scene, x, y, str, size, opts = {}) {
  const t = makeText(scene, x, y, str, size, "#FFD21E", { stroke: "#3a1a00", strokeThickness: Math.max(3, size * 0.09), ...opts });
  const grd = t.context.createLinearGradient(0, 12, 0, t.height - 12);
  grd.addColorStop(0, "#FFF6B0");
  grd.addColorStop(0.45, "#FFD21E");
  grd.addColorStop(1, "#FF8A00");
  t.setFill(grd);
  t.setShadow(0, 0, "#ff9a00", 14, true, true);
  return t;
}

// Rising text such as "+30", "CRIT!", "WAVE 3!".
// Popups are reused per style (each text has its own canvas and texture, so
// creating one on every kill is costly).
export function floatText(scene, x, y, str, color, size, { gold = false, rise = 60, duration = 900 } = {}) {
  const px = Math.round(size * scene.k * 1.15);
  const key = `${gold ? "g" : color}|${px}`;
  const pool = scene.textPool?.get(key);
  let t = pool?.pop();
  while (t && !t.scene) t = pool.pop();
  if (t) t.setText(str).setPosition(x, y).setVisible(true).setActive(true);
  else {
    t = gold ? goldText(scene, x, y, str, px) : makeText(scene, x, y, str, px, color, { stroke: "#000", strokeThickness: Math.max(3, px * 0.12), glow: color, glowBlur: 8 });
    t.poolKey = key;
    t.setDepth(DEPTH.hudFx);
  }
  scene.tweens.add({ targets: t, y: y - rise * scene.k, alpha: { from: 1, to: 0 }, scale: { from: 0.7, to: 1.08 }, duration, ease: "Quad.easeOut", onComplete: () => releaseText(scene, t) });
  return t;
}
function releaseText(scene, t) {
  if (!t.scene) return;
  t.setVisible(false).setActive(false);
  if (!scene.textPool) scene.textPool = new Map();
  const list = scene.textPool.get(t.poolKey) || [];
  if (list.length < 30) { list.push(t); scene.textPool.set(t.poolKey, list); } else t.destroy();
}

// Big centre banner ("WAVE 4!", "BOSS INCOMING!").
export function banner(scene, str, color = null, size = 46) {
  const y = scene.vh * 0.36;
  const t = color ? makeText(scene, scene.vw / 2, y, str, Math.round(size * scene.S + 14), color, { stroke: "#000", strokeThickness: 6, glow: color, glowBlur: 16 })
    : goldText(scene, scene.vw / 2, y, str, Math.round(size * scene.S + 14));
  t.setDepth(DEPTH.hudFx).setScale(0.4).setAlpha(0);
  scene.tweens.add({ targets: t, scale: 1, alpha: 1, duration: 260, ease: "Back.easeOut" });
  scene.tweens.add({ targets: t, alpha: 0, y: y - 30 * scene.S, delay: 1000, duration: 400, onComplete: () => t.destroy() });
  return t;
}

// Effect images are reused instead of created and destroyed on every kill:
// fewer allocations means no garbage-collection hitches mid-hunt.
function fx(scene, x, y, key, size) {
  const pool = scene.fxPool?.get(key);
  let img = pool?.pop();
  while (img && !img.scene) img = pool.pop(); // skip any destroyed with an old round
  if (img) return img.setPosition(x, y).setScale(size / ART_SCALE).setAlpha(1).setRotation(0).clearTint().setVisible(true).setActive(true);
  img = addArt(scene, x, y, key, size);
  img.fxKey = key;
  return img;
}
function release(scene, img) {
  if (!img.scene) return;
  img.setVisible(false).setActive(false);
  if (!scene.fxPool) scene.fxPool = new Map();
  const list = scene.fxPool.get(img.fxKey) || [];
  if (list.length < 80) { list.push(img); scene.fxPool.set(img.fxKey, list); } else img.destroy();
}

export function particle(scene, key, x, y, tint, size, duration, rise) {
  const p = fx(scene, x, y, key, size).setTint(tint).setBlendMode(ADD()).setDepth(DEPTH.fx);
  scene.tweens.add({ targets: p, y: y + rise * scene.S, alpha: 0, scale: p.scale * 0.6, duration, onComplete: () => release(scene, p) });
}

export function flash(scene, x, y, tint, size, grow = 1.6, duration = 220) {
  const f = fx(scene, x, y, "fx-glow", size).setTint(tint).setBlendMode(ADD()).setDepth(DEPTH.fx);
  scene.tweens.add({ targets: f, alpha: 0, scale: f.scale * grow, duration, onComplete: () => release(scene, f) });
}

export function missPuff(scene, x, y) {
  particle(scene, "fx-smoke", x, y, 0x9fb88f, 0.5 * scene.S, 500, -10);
}

// Splat, glow, ring and sparks where a mosquito died.
export function killBurst(scene, x, y, type, size, { big = false, gold = false } = {}) {
  const color = gold ? MOSQUITO_COLORS.golden : MOSQUITO_COLORS[type];
  const S = size * (big ? 1.6 : 1);
  const splat = fx(scene, x, y, "fx-splat", 0.2 * S).setTint(color).setBlendMode(Phaser.BlendModes.NORMAL).setDepth(DEPTH.fx).setAngle(Phaser.Math.Between(0, 360)).setAlpha(0.85);
  scene.tweens.add({ targets: splat, scale: sz(0.75 * S), duration: 90, ease: "Quad.easeOut" });
  scene.tweens.add({ targets: splat, alpha: 0, delay: 500, duration: 500, onComplete: () => release(scene, splat) });
  const glow = fx(scene, x, y, "fx-glow", 0.3 * S).setTint(color).setBlendMode(ADD()).setDepth(DEPTH.fx);
  scene.tweens.add({ targets: glow, scale: sz(1.3 * S), alpha: 0, duration: 380, onComplete: () => release(scene, glow) });
  const ring = fx(scene, x, y, "fx-ring", 0.2 * S).setTint(color).setBlendMode(ADD()).setDepth(DEPTH.fx);
  scene.tweens.add({ targets: ring, scale: sz(1.1 * S), alpha: 0, duration: 420, onComplete: () => release(scene, ring) });
  const n = Math.round((big ? 26 : gold ? 18 : 12) * (scene.lowFx ? 0.4 : 1));
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, d = Phaser.Math.Between(60, 150) * S;
    const sp = fx(scene, x, y, "fx-spark", Phaser.Math.FloatBetween(0.4, 0.8) * S).setTint(i % 2 ? color : 0xfff27a)
      .setBlendMode(ADD()).setDepth(DEPTH.fx).setRotation(a);
    scene.tweens.add({ targets: sp, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, alpha: 0, duration: Phaser.Math.Between(300, 520), ease: "Quad.easeOut", onComplete: () => release(scene, sp) });
  }
  if (gold) for (let i = 0; i < 8; i++) particle(scene, "fx-sparkle", x + Phaser.Math.Between(-60, 60) * S, y + Phaser.Math.Between(-50, 50) * S, 0xffe27a, 0.5 * S, 700, -40);
}

export function lightning(scene, a, b, tint = 0xd58cff) {
  const len = Phaser.Math.Distance.Between(a.x, a.y, b.x, b.y);
  const bolt = scene.add.image((a.x + b.x) / 2, (a.y + b.y) / 2, "fx-lightning")
    .setScale(len / (300 * ART_SCALE), sz(0.5 * scene.S + 0.2)).setRotation(Phaser.Math.Angle.Between(a.x, a.y, b.x, b.y))
    .setTint(tint).setBlendMode(ADD()).setDepth(DEPTH.fx);
  scene.tweens.add({ targets: bolt, alpha: 0, duration: 380, delay: 80, onComplete: () => bolt.destroy() });
}

export function shockwave(scene, x, y, tint, toSize, duration = 650) {
  const wave = fx(scene, x, y, "fx-shockwave", 0.2).setTint(tint).setBlendMode(ADD()).setDepth(DEPTH.fx);
  scene.tweens.add({ targets: wave, scale: sz(toSize), alpha: 0, duration, ease: "Quad.easeOut", onComplete: () => release(scene, wave) });
}
