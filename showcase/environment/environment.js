/*
 * Excerpt from Mosquito Hunt: The Sting Wars.
 * Copyright (c) Greenman Environmental Innovations (RC-9191629). All rights reserved.
 * Shown for viewing and learning only. Not licensed for reuse. See LICENSE.
 * Curated for illustration: this is not the complete production source code.
 */

import * as Phaser from "phaser";
import { addArt } from "../art.js";
import { PAINTED, PAINTED_BG, PAINTED_KEY, levelBg } from "../painted.js";

export const DESIGN_W = 720;
export const DESIGN_H = 1280;
export const DEPTH = { bg: 0, env: 5, drops: 18, mosq: 20, boss: 22, fx: 30, swatter: 40, hud: 50, hudFx: 60, overlay: 80 };

// The animated swamp behind the hunt: the painted swamp (Boss Raid has its own,
// darker one) with painted vines, snapping plants, reeds, drifting fog and
// fireflies. Falls back to the SVG swamp if the painted art is missing.
export function buildEnvironment(scene) {
  // Boss Raid has its own stormy swamp; otherwise the player's Hunter Level picks
  // the time of day (falls back to the morning swamp if that picture isn't loaded).
  const lv = levelBg(scene.bgLevel);
  const useLevel = scene.mode?.id !== "boss_raid" && scene.textures.exists(lv.key);
  const bgKey = scene.mode?.id === "boss_raid" ? PAINTED_BG.boss : useLevel ? lv.key : PAINTED_BG.swamp;
  const tint = useLevel ? lv.tint : 0xffffff;
  if (!scene.textures.exists(PAINTED_KEY) || !scene.textures.exists(bgKey)) return buildSvgEnvironment(scene);
  const { vw, vh, S } = scene;
  const img = (x, y, name, width, depth) => {
    const im = scene.add.image(x, y, PAINTED_KEY, name).setDepth(depth);
    if (tint !== 0xffffff) im.setTint(tint);
    return im.setScale(width / PAINTED[name].w);
  };

  // Background, covering the screen; slightly darkened so mosquitoes stand out.
  const src = scene.textures.get(bgKey).getSourceImage();
  const cover = Math.max(vw / src.width, vh / src.height);
  scene.add.image(vw / 2, vh / 2, bgKey).setScale(cover).setDepth(DEPTH.bg).setTint(0xd2d2d2);

  // Fog over the water, drifting (not on Low quality: two big see-through
  // layers over the whole width cost slow phones the most drawing time).
  if (!scene.lowFx) [[0, 0.56, 0.45], [1, 0.7, 0.35]].forEach(([i, fy, a]) => {
    const fog = img(vw / 2, vh * fy, "fog", vw * 1.5, DEPTH.env + 3).setAlpha(a);
    scene.tweens.add({ targets: fog, x: vw / 2 + (i ? -50 : 50) * S, duration: 9000 + i * 3000, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  });

  // Vines hanging from the top corners, swaying.
  [[-8, -1, 1], [vw + 8, 1, -1]].forEach(([x, dir, flip], i) => {
    const vine = img(x, -12 * S, "vine", 150 * S, DEPTH.env + 1).setOrigin(dir < 0 ? 0.25 : 0.75, 0).setFlipX(flip < 0);
    scene.tweens.add({ targets: vine, angle: { from: -2.5, to: 2.5 }, duration: 2800 + i * 500, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  });

  // Snapping plants at the screen edges.
  paintedPlant(scene, img, vw + 18 * S, vh * 0.66, -1);
  paintedPlant(scene, img, -18 * S, vh * 0.44, 1);

  // Reeds in the bottom corners.
  const reedY = vh - 170 * S;
  img(-20 * S, reedY, "reeds", 210 * S, DEPTH.env + 2).setOrigin(0.3, 1);
  img(vw + 20 * S, reedY + 8 * S, "reeds", 190 * S, DEPTH.env + 2).setOrigin(0.7, 1).setFlipX(true);

  fireflies(scene);
}

// A painted carnivorous plant leaning in from a screen edge; it sways and
// now and then snaps (a quick squash toward its mouth).
function paintedPlant(scene, img, x, y, dir) {
  const S = scene.S;
  const p = img(x, y, "plant", 230 * S, DEPTH.env + 2).setOrigin(0.5, 0.95).setFlipX(dir > 0).setAngle(dir * 8);
  const base = p.scaleX;
  scene.tweens.add({ targets: p, angle: dir * 8 + 4, duration: 2300, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  const snap = () => {
    scene.tweens.add({
      targets: p, scaleY: base * 0.9, scaleX: base * 1.06, duration: 90, yoyo: true, hold: 120, ease: "Quad.easeIn",
      onComplete: () => scene.time.delayedCall(Phaser.Math.Between(2200, 4200), snap),
    });
  };
  scene.time.delayedCall(Phaser.Math.Between(400, 2500), snap);
}

function fireflies(scene) {
  const { vw, vh } = scene;
  for (let i = 0; i < (scene.lowFx ? 12 : 34); i++) {
    const dot = addArt(scene, Phaser.Math.Between(0, vw), Phaser.Math.Between(110, vh * 0.78), "fx-dot", Phaser.Math.FloatBetween(0.2, 0.45))
      .setTint(Math.random() < 0.8 ? 0xd9ff5a : 0xfff3a0).setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.env + 4);
    scene.tweens.add({ targets: dot, alpha: { from: 0.1, to: 1 }, duration: Phaser.Math.Between(700, 1800), yoyo: true, repeat: -1, delay: Phaser.Math.Between(0, 1500) });
    scene.tweens.add({ targets: dot, x: dot.x + Phaser.Math.Between(-30, 30), y: dot.y + Phaser.Math.Between(-20, 20), duration: Phaser.Math.Between(3000, 6000), yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  }
}

// The original SVG swamp.
function buildSvgEnvironment(scene) {
  const { vw, vh, S } = scene;
  const cover = Math.max(vw / DESIGN_W, vh / DESIGN_H);
  addArt(scene, (vw - DESIGN_W * cover) / 2, (vh - DESIGN_H * cover) / 2, "bg-swamp", cover).setDepth(DEPTH.bg);

  const waterTop = vh * 0.5;
  const ws = Math.max(vw / DESIGN_W, (vh - waterTop + 20) / 600);
  addArt(scene, vw / 2, waterTop, "bg-water", ws).setDepth(DEPTH.bg + 1);

  [[0, 0.46], [1, 0.58]].forEach(([i, fy]) => {
    const fog = addArt(scene, vw / 2, vh * fy, "env-fog", ws * 1.2).setDepth(DEPTH.env + 3).setAlpha(0.7);
    scene.tweens.add({ targets: fog, x: vw / 2 + (i ? -60 : 60) * S, duration: 9000 + i * 3000, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  });

  const pads = [[0.4, 0.66, "a", 1], [0.68, 0.62, "b", 1], [0.2, 0.57, "c", 1.1], [0.6, 0.73, "c", 1], [0.12, 0.7, "b", 0.9]];
  for (const [px, py, k, sz] of pads) {
    const pad = addArt(scene, vw * px, vh * py, `env-lilypad-${k}`, S * sz * 1.2).setDepth(DEPTH.env);
    scene.tweens.add({ targets: pad, y: pad.y + 3 * S, angle: Phaser.Math.Between(-2, 2), duration: Phaser.Math.Between(1800, 2600), yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  }

  [[0.07, "a"], [0.3, "b"], [0.56, "a"], [0.8, "b"], [0.96, "a"]].forEach(([px, k], i) => {
    const vine = addArt(scene, vw * px, -10, `env-vine-${k}`, S * (0.8 + (i % 2) * 0.2)).setDepth(DEPTH.env + 1);
    scene.tweens.add({ targets: vine, angle: { from: -2.5, to: 2.5 }, duration: 2600 + i * 400, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  });

  plant(scene, vw + 6, vh * 0.2, -1, 18);
  plant(scene, -6, vh * 0.47, 1, -14);
  plant(scene, vw + 6, vh * 0.6, -1, -10);

  const reedY = vh - 250 * S;
  addArt(scene, 60 * S, reedY, "env-reeds", S * 0.9).setDepth(DEPTH.env + 2);
  addArt(scene, vw - 50 * S, reedY + 10 * S, "env-reeds", S * 0.8).setDepth(DEPTH.env + 2).setFlipX(true);

  fireflies(scene);
}

// Carnivorous plant with snapping jaws.
function plant(scene, x, y, dir, tilt) {
  const s = scene.S * 0.62;
  const c = scene.add.container(x, y).setDepth(DEPTH.env + 2).setScale(dir * s, s).setAngle(tilt);
  const stem = scene.add.image(-6, 0, "env-plant-stem").setOrigin(0.5, 0).setScale(0.5).setAngle(-40);
  const top = addArt(scene, 0, 0, "env-plant-jaw-top").setAngle(-28);
  const bottom = addArt(scene, 0, 0, "env-plant-jaw-bottom").setAngle(28);
  c.add([stem, bottom, top]);
  const chomp = () => {
    scene.tweens.add({ targets: top, angle: -2, duration: 90, ease: "Quad.easeIn", yoyo: true, hold: 160 });
    scene.tweens.add({
      targets: bottom, angle: 2, duration: 90, ease: "Quad.easeIn", yoyo: true, hold: 160,
      onComplete: () => scene.time.delayedCall(Phaser.Math.Between(2200, 4200), chomp),
    });
  };
  scene.time.delayedCall(Phaser.Math.Between(400, 2500), chomp);
  scene.tweens.add({ targets: c, angle: tilt + 4, duration: 2200, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
}
