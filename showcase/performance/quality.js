/*
 * Excerpt from Mosquito Hunt: The Sting Wars.
 * Copyright (c) Greenman Environmental Innovations (RC-9191629). All rights reserved.
 * Shown for viewing and learning only. Not licensed for reuse. See LICENSE.
 * Curated for illustration: this is not the complete production source code.
 */

// Graphics quality: "auto" (default), "high" or "low".
// Low renders at 1x resolution with fewer particles. In auto mode the hunt
// measures the frame rate and steps down (high → medium → low) on slow phones.
const KEY = "sw_quality", AUTO_KEY = "sw_quality_auto";
const get = (k, d) => { try { return localStorage.getItem(k) || d; } catch { return d; } };
const set = (k, v) => { try { localStorage.setItem(k, v); } catch {} };

export const qualitySetting = () => get(KEY, "auto");
export function setQualitySetting(v) {
  set(KEY, v);
  if (v === "auto") set(AUTO_KEY, "high"); // re-measure from the top
}
// The quality to use right now.
export const effectiveQuality = () => (qualitySetting() === "auto" ? get(AUTO_KEY, "high") : qualitySetting());
// Called by the hunt after measuring the frame rate. Auto steps down gently:
// "medium" first (slightly lower sharpness, all effects kept), "low" only if
// the phone still can't keep up.
export function reportFps(avg) {
  if (qualitySetting() !== "auto" || avg >= 40) return null;
  const now = get(AUTO_KEY, "high");
  const next = now === "high" ? "medium" : "low";
  if (next === now) return null;
  set(AUTO_KEY, next);
  return next;
}
// Canvas pixels per screen pixel for each quality.
export const qualityDpr = (q, device = window.devicePixelRatio || 1) => (q === "low" ? 1 : Math.min(device, q === "medium" ? 1.5 : 2));

// Camera shake on big hits (Settings → Screen shake).
export const shakeEnabled = () => get("sw_shake", "on") !== "off";
export const setShakeEnabled = (on) => set("sw_shake", on ? "on" : "off");
