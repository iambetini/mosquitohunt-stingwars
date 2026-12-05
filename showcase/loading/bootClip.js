/*
 * Excerpt from Mosquito Hunt: The Sting Wars.
 * Copyright (c) Greenman Environmental Innovations (RC-9191629). All rights reserved.
 * Shown for viewing and learning only. Not licensed for reuse. See LICENSE.
 * Curated for illustration: this is not the complete production source code.
 */

// Start-up loading clip: the hunter zapping a giant mosquito, behind the
// loading screen. Its first frame shows the moment the page opens; the clip
// plays once and the syringe fills with it (see useBoot in App.jsx).
//
// - First open of the day: the clip always plays (no skip).
// - Later opens that day: if the game is ready before the clip has started
//   (a strong connection), the game goes straight in; otherwise the clip
//   plays, with "Tap to skip" once the game is ready.
// - No clip (reduced motion, data saver, autoplay blocked, or it can't load):
//   the first frame stays as a still and the syringe follows real loading.
import poster from "../assets/loading/clip-poster.webp?url";
import av1 from "../assets/loading/clip.av1.mp4?url";
import h264 from "../assets/loading/clip.h264.mp4?url";

export const CLIP_URLS = { poster, av1, h264 };

// Runs as an inline <script> in the built index.html (scripts/inject-splash.mjs),
// before the game's code has downloaded, so it must stay self-contained (no
// imports, plain ES5-style code). In development it runs from getBootClip().
export function setupBootClip(u) {
  if (window.__bootClip) return window.__bootClip;
  var c = { mode: "still", started: false, ended: false, failed: false, video: null, el: null };
  window.__bootClip = c;
  var el = document.createElement("div");
  el.className = "boot-clip";
  el.setAttribute("aria-hidden", "true");
  var img = document.createElement("img");
  img.className = "boot-clip-media";
  img.alt = "";
  img.src = u.poster;
  el.appendChild(img);
  c.el = el;
  document.body.appendChild(el);

  try {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return c;
    if (navigator.connection && navigator.connection.saveData) return c;
  } catch (e) {}
  var d = new Date();
  var day = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  var seen = null;
  try { seen = localStorage.getItem("sw_clip_day"); } catch (e) {}
  c.mode = seen === day ? "later" : "first";

  var v = document.createElement("video");
  v.className = "boot-clip-media";
  v.muted = true;
  v.defaultMuted = true;
  v.playsInline = true;
  v.setAttribute("muted", "");
  v.setAttribute("playsinline", "");
  v.setAttribute("disablepictureinpicture", "");
  v.preload = "auto";
  v.poster = u.poster;
  [[u.av1, 'video/mp4; codecs="av01.0.04M.08"'], [u.h264, 'video/mp4; codecs="avc1.64001F"']].forEach(function (s) {
    var e = document.createElement("source");
    e.src = s[0];
    e.type = s[1];
    v.appendChild(e);
  });
  v.addEventListener("playing", function () {
    if (c.started) return;
    c.started = true;
    el.className = "boot-clip on";
    // Today's full showing has begun; later opens today may go straight in.
    if (c.mode === "first") { try { localStorage.setItem("sw_clip_day", day); } catch (e) {} }
  });
  v.addEventListener("ended", function () { c.ended = true; });
  // Load errors fire on the <source> elements; the clip has failed once none is left.
  v.addEventListener("error", function () { if (v.networkState === 3) c.failed = true; }, true);
  c.video = v;
  el.appendChild(v);
  var p = v.play();
  if (p && p.catch) p.catch(function () { if (!c.started) c.failed = true; });
  return c;
}

export function getBootClip() {
  return window.__bootClip || setupBootClip(CLIP_URLS);
}

// 0..1 through the clip (1 once it has ended).
export function clipProgress(c) {
  if (!c.started) return 0;
  if (c.ended) return 1;
  const d = c.video.duration;
  return d > 0 ? Math.min(1, c.video.currentTime / d) : 0;
}

// Stops the clip and its download (used when it's skipped or not needed).
export function stopBootClip(c) {
  const v = c.video;
  if (!v) return;
  v.pause();
  v.querySelectorAll("source").forEach((s) => s.remove());
  v.removeAttribute("src");
  v.load();
}

// Fades the clip out with the loading screen, then removes it.
export function removeBootClip(c, fade) {
  if (!c.el) return;
  if (fade) { c.el.classList.add("leaving"); return; }
  stopBootClip(c);
  c.el.remove();
  c.el = null;
}
