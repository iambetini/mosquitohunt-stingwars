/*
 * Excerpt from Mosquito Hunt: The Sting Wars.
 * Copyright (c) Greenman Environmental Innovations (RC-9191629). All rights reserved.
 * Shown for viewing and learning only. Not licensed for reuse. See LICENSE.
 * Curated for illustration: this is not the complete production source code.
 */

import { FLAP_ART } from "../lib/menuArt.js";
import { MOSQ_RIG, PAINTED } from "../game/painted.js";

// A painted mosquito with flapping wings for the React screens, built like the
// hunt's (src/game/painted.js): the wingless body plus its wing used twice, a
// darker, smaller back wing and a front wing, both attached at the shoulder
// and flapping by squashing onto their root. Fills its parent's width; faces
// right (add a scaleX(-1) on the parent to face left).
const VB_W = 230; // body width in viewBox units
const WING_LEN = 0.62; // wing length as a share of the body width
const WINGS = [
  { cls: "back", angle: 38, scale: 0.88 },
  { cls: "front", angle: 16, scale: 1 },
];

export default function FlapMosquito({ type, className = "" }) {
  const [body, wing] = FLAP_ART[type];
  const bf = PAINTED[`body-${type}`], wf = PAINTED[`wing-${type}`];
  const rig = MOSQ_RIG[type];
  const vbH = (VB_W * bf.h) / bf.w;
  const sx = rig.shoulder[0] * VB_W, sy = rig.shoulder[1] * vbH;
  const wingImg = (o) => {
    const w = WING_LEN * VB_W * o.scale, h = (w * wf.h) / wf.w;
    return (
      <g key={o.cls} className={`flap-wing ${o.cls}`} style={{ transformOrigin: `${sx}px ${sy}px`, "--a": `${o.angle}deg` }}>
        <image href={wing} x={sx - rig.root[0] * w} y={sy - rig.root[1] * h} width={w} height={h} />
      </g>
    );
  };
  return (
    <svg className={"flap-mosq " + className} viewBox={`0 0 ${VB_W} ${vbH}`} aria-hidden="true">
      {wingImg(WINGS[0])}
      <image href={body} x="0" y="0" width={VB_W} height={vbH} />
      {wingImg(WINGS[1])}
    </svg>
  );
}
