"use client";

import { useEffect, useRef } from "react";

const START_DELAY_MS = 140;
const EXPAND_DURATION_MS = 2800;

interface MicroBarb {
  t: number; // position along parent needle [0..1]
  angle: number;
  len: number;
  alphaFactor: number;
}

interface IceNeedle {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  width: number;
  alpha: number;
  tStart: number;
  tEnd: number;
  barbs: MicroBarb[];
}

interface FrostDust {
  x: number;
  y: number;
  size: number;
  alpha: number;
  tStart: number;
  bright: boolean;
}

interface HazeAnchor {
  x: number;
  y: number;
  rx: number;
  ry: number;
  alpha: number;
  tStart: number;
  tEnd: number;
}

interface RimArc {
  flip: boolean;
  nucleationS: number;
  minS: number;
  maxS: number;
  strength: number;
  tStart: number;
  tEnd: number;
}

interface FrostScene {
  w: number;
  h: number;
  r: number;
  needles: IceNeedle[];
  dust: FrostDust[];
  hazes: HazeAnchor[];
  rimArcs: RimArc[];
}

function createRng(seed: number) {
  let state = seed >>> 0 || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function clamp01(value: number) {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

function easeOutCubic(t: number) {
  const inv = 1 - t;
  return 1 - inv * inv * inv;
}

function easeOutQuad(t: number) {
  const inv = 1 - t;
  return 1 - inv * inv;
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/**
 * Parameterize the pill perimeter around the top-right shoulder.
 * s = 0 is the top-right tangent point (w - r, 0).
 * s < 0 wraps clockwise down the right semicircle; s > 0 travels left along the top edge.
 */
function sampleRimLocal(w: number, r: number, s: number, inset = 0) {
  const ir = Math.max(0.5, r - inset);
  if (s < 0) {
    const theta = -Math.PI / 2 + -s / r;
    const x = w - r + Math.cos(theta) * ir;
    const y = r + Math.sin(theta) * ir;
    const inward = theta + Math.PI;
    return { x, y, inward };
  }
  return {
    x: w - r - s,
    y: inset,
    inward: Math.PI / 2,
  };
}

function sampleRim(
  w: number,
  h: number,
  r: number,
  s: number,
  flip: boolean,
  inset = 0,
) {
  const p = sampleRimLocal(w, r, s, inset);
  if (!flip) return p;
  return {
    x: w - p.x,
    y: h - p.y,
    inward: p.inward + Math.PI,
  };
}

function buildCornerZone(
  scene: FrostScene,
  opts: {
    seed: number;
    flip: boolean;
    reachX: number;
    arcWrap: number;
    strength: number;
    delayOffset: number;
  },
) {
  const { w, h, r } = scene;
  const rand = createRng(opts.seed);
  const { flip, reachX, arcWrap, strength, delayOffset } = opts;

  const nucleationS = -r * 0.42;
  const minS = -r * Math.PI * arcWrap;
  const maxS = reachX;
  const spanLeft = Math.max(1, Math.abs(minS - nucleationS));
  const spanRight = Math.max(1, maxS - nucleationS);

  const normDistAt = (s: number) => {
    const span = s < nucleationS ? spanLeft : spanRight;
    return clamp01(Math.abs(s - nucleationS) / span);
  };

  const mapPoint = (x: number, y: number) =>
    flip ? { x: w - x, y: h - y } : { x, y };

  scene.rimArcs.push({
    flip,
    nucleationS,
    minS,
    maxS,
    strength,
    tStart: delayOffset,
    tEnd: Math.min(1, delayOffset + 0.78),
  });

  // 1. Wide, silky, low-opacity cool slate-ice corner haze (like Antigravity's soft corner bloom)
  // Primary wide atmospheric bloom seated near the corner shoulder
  const cornerPt = mapPoint(w - r * 0.25, r * 0.28);
  scene.hazes.push({
    x: cornerPt.x,
    y: cornerPt.y,
    rx: reachX * 1.15,
    ry: h * 1.35,
    alpha: 0.145 * strength,
    tStart: delayOffset,
    tEnd: clamp01(delayOffset + 0.68),
  });

  // Secondary softer mist hugging slightly tighter into the curved corner
  const tightPt = mapPoint(w - r * 0.12, r * 0.42);
  scene.hazes.push({
    x: tightPt.x,
    y: tightPt.y,
    rx: reachX * 0.52,
    ry: h * 0.85,
    alpha: 0.085 * strength,
    tStart: delayOffset,
    tEnd: clamp01(delayOffset + 0.52),
  });

  // 2. Starry, crisp pinpoint frost dust scattered generously across the frosted corner wedge
  const dustCount = Math.round((155 + reachX * 0.95) * strength);
  for (let i = 0; i < dustCount; i++) {
    // Biased toward the corner (x near w, y near 0 in top-right space), tapering softly inward
    const ux = rand() ** 1.55;
    const uy = rand() ** 1.45;
    const dx = ux * (reachX + r * 0.9);
    const dy = uy * h * 1.05;

    // Soft diagonal elliptical envelope so dust fades naturally into the dark pill interior
    const envDist = Math.hypot(dx / (reachX + r * 0.85), dy / (h * 1.05));
    if (envDist > 1.02) continue;
    const falloff = (1 - clamp01(envDist)) ** 1.35;

    const pt = mapPoint(w - dx, dy);
    const bright = rand() < 0.14 && falloff > 0.28;
    const t0 = clamp01(delayOffset + envDist * 0.66 + rand() * 0.08);

    scene.dust.push({
      x: pt.x,
      y: pt.y,
      size: bright ? 0.85 + rand() * 0.4 : 0.45 + rand() * 0.55,
      alpha: bright
        ? (0.42 + rand() * 0.34) * falloff * strength
        : (0.12 + rand() * 0.32) * falloff * strength,
      tStart: t0,
      bright,
    });
  }

  // 3. Razor-thin, straight criss-crossing crystalline ice needles rooted on the rim
  //    (matching Antigravity's intersecting geometric frost shards + delicate micro-barbs)
  const addNeedle = (
    x0: number,
    y0: number,
    angle: number,
    len: number,
    width: number,
    alpha: number,
    tStart: number,
    duration: number,
    barbDensity: number,
  ) => {
    const x1 = x0 + Math.cos(angle) * len;
    const y1 = y0 + Math.sin(angle) * len;
    const barbs: MicroBarb[] = [];

    if (barbDensity > 0 && len > 10) {
      const step = 3.2 / barbDensity;
      for (let dist = 2.4; dist < len * 0.78; dist += step + rand() * 2.4) {
        const t = dist / len;
        const taper = 1 - t * 0.82;
        for (const side of [-1, 1] as const) {
          if (rand() < 0.28) continue;
          const bAngle = angle + side * (0.92 + (rand() - 0.5) * 0.22);
          const bLen =
            (1.6 + rand() * 3.8) * taper * (0.65 + 0.35 * barbDensity);
          if (bLen < 1.2) continue;
          barbs.push({
            t,
            angle: bAngle,
            len: bLen,
            alphaFactor: (0.45 + rand() * 0.35) * taper,
          });
        }
      }
    }

    scene.needles.push({
      x0,
      y0,
      x1,
      y1,
      width,
      alpha,
      tStart,
      tEnd: clamp01(tStart + duration),
      barbs,
    });
  };

  // Layer A: Long, gossamer criss-crossing crystal shafts along the top edge & right curve
  // Alternating left-leaning and right-leaning slants create Antigravity's crystalline lattice web!
  let s = minS * 0.88;
  let parity = 0;
  while (s < maxS * 0.94) {
    const nd = normDistAt(s);
    const proximity = (1 - nd) ** 1.15;
    if (proximity > 0.08) {
      const pt = sampleRim(w, h, r, s, flip, 0);
      const onArc = s < 0;

      // Criss-crossing crystalline angles (~±22-48deg off inward normal)
      const slantSign = parity % 2 === 0 ? 1 : -1;
      const slant = slantSign * (0.32 + rand() * 0.46) + (rand() - 0.5) * 0.12;
      const angle = pt.inward + slant;

      // Longer delicate shafts near the corner, gently shorter as they trail along the edge
      const len = onArc
        ? 14 + rand() * 26 * (0.35 + 0.65 * proximity)
        : 10 + rand() * 22 * (0.28 + 0.72 * proximity);

      const t0 = clamp01(delayOffset + nd * 0.55 + rand() * 0.05);
      const dur = clamp01(0.18 + (len / 46) * 0.2);

      addNeedle(
        pt.x,
        pt.y,
        angle,
        len,
        0.52 + proximity * 0.22,
        (0.18 + rand() * 0.28) * (0.3 + 0.7 * proximity) * strength,
        t0,
        dur,
        proximity > 0.35 ? 0.9 : 0.45,
      );
      parity += 1;
    }

    s += s < 0 ? 4.8 + rand() * 4.4 : 7.5 + rand() * 7.5;
  }

  // Layer B: Extra dense intersecting micro-lattice right inside the top-right / bottom-left corner cap
  for (let i = 0; i < 16; i++) {
    const u = rand();
    const cs = lerp(minS * 0.72, Math.min(maxS * 0.42, 46), u);
    const nd = normDistAt(cs);
    const proximity = (1 - nd) ** 1.3;
    const pt = sampleRim(w, h, r, cs, flip, 0);

    const slant = (i % 2 === 0 ? 1 : -1) * (0.48 + rand() * 0.52);
    const angle = pt.inward + slant;
    const len = 8 + rand() * 19 * (0.35 + 0.65 * proximity);
    const t0 = clamp01(delayOffset + nd * 0.45 + rand() * 0.07);

    addNeedle(
      pt.x,
      pt.y,
      angle,
      len,
      0.44 + rand() * 0.22,
      (0.24 + rand() * 0.32) * proximity * strength,
      t0,
      0.22,
      0.8,
    );
  }
}

function buildFrostScene(w: number, h: number, radius: number): FrostScene {
  const r = Math.min(radius, h / 2);
  const scene: FrostScene = {
    w,
    h,
    r,
    needles: [],
    dust: [],
    hazes: [],
    rimArcs: [],
  };

  const compact = w < 460;
  // Wide, airy Antigravity-style corner reach scaled cleanly for desktop & mobile pills
  const reachTR = Math.min(compact ? 118 : 228, w * 0.36);
  const reachBL = Math.min(compact ? 82 : 148, w * 0.24);

  // Top-right primary corner (richer, wider — mirrors Antigravity's top-right focus)
  buildCornerZone(scene, {
    seed: 24122026,
    flip: false,
    reachX: reachTR,
    arcWrap: 0.72,
    strength: 1,
    delayOffset: 0,
  });

  // Bottom-left secondary corner (lighter diagonal balance, clears the top-left Santa hat)
  buildCornerZone(scene, {
    seed: 12252026,
    flip: true,
    reachX: reachBL,
    arcWrap: 0.52,
    strength: 0.76,
    delayOffset: 0.08,
  });

  return scene;
}

/**
 * Strokes ONLY the active frosted portion of the pill's 1px border — crisp glass rim, zero halo bleed.
 */
function strokeCrispRim(
  ctx: CanvasRenderingContext2D,
  scene: FrostScene,
  arc: RimArc,
  progress: number,
) {
  if (progress <= arc.tStart) return;
  const local = easeOutCubic(
    clamp01((progress - arc.tStart) / Math.max(0.01, arc.tEnd - arc.tStart)),
  );
  if (local <= 0.01) return;

  const { w, h, r } = scene;
  const curMin = lerp(arc.nucleationS, arc.minS, local);
  const curMax = lerp(arc.nucleationS, arc.maxS, local);
  const halfLeft = Math.max(1, Math.abs(curMin - arc.nucleationS));
  const halfRight = Math.max(1, Math.abs(curMax - arc.nucleationS));

  const step = 3;
  ctx.lineCap = "round";
  ctx.lineWidth = 1;

  let prev = sampleRim(w, h, r, curMin, arc.flip, 0.5);
  for (let s = curMin + step; s <= curMax + step * 0.5; s += step) {
    const clampedS = Math.min(s, curMax);
    const curr = sampleRim(w, h, r, clampedS, arc.flip, 0.5);
    const midS = clampedS - step * 0.5;
    const span = midS < arc.nucleationS ? halfLeft : halfRight;
    const nd = clamp01(Math.abs(midS - arc.nucleationS) / span);
    const falloff = (1 - nd) ** 1.45;
    const alpha = 0.44 * arc.strength * falloff * (0.4 + 0.6 * local);

    if (alpha > 0.005) {
      ctx.strokeStyle = `rgba(216, 232, 248, ${alpha})`;
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(curr.x, curr.y);
      ctx.stroke();
    }
    prev = curr;
  }
}

function renderFrost(
  ctx: CanvasRenderingContext2D,
  scene: FrostScene,
  progress: number,
  dpr: number,
) {
  const { w, h, r, needles, dust, hazes, rimArcs } = scene;
  const p = clamp01(progress);

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  if (p <= 0.001) return;

  const pillClip = new Path2D();
  pillClip.roundRect(0, 0, w, h, r);

  ctx.save();
  ctx.clip(pillClip);

  // 1. Wide, silky, cool slate-ice atmospheric haze
  for (let i = 0; i < hazes.length; i++) {
    const hz = hazes[i];
    if (p <= hz.tStart) continue;
    const local = easeOutCubic(
      clamp01((p - hz.tStart) / Math.max(0.01, hz.tEnd - hz.tStart)),
    );
    const rx = Math.max(1, hz.rx * (0.28 + 0.72 * local));
    const ry = Math.max(1, hz.ry * (0.28 + 0.72 * local));
    const alpha = hz.alpha * local;

    ctx.save();
    ctx.translate(hz.x, hz.y);
    ctx.scale(1, ry / rx);
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    grad.addColorStop(0, `rgba(204, 222, 244, ${alpha})`);
    grad.addColorStop(0.42, `rgba(188, 210, 238, ${alpha * 0.48})`);
    grad.addColorStop(1, "rgba(188, 210, 238, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 2. Crisp, starry frost dust scattered across the corner mist
  for (let i = 0; i < dust.length; i++) {
    const d = dust[i];
    if (p <= d.tStart) continue;
    const elapsed = clamp01((p - d.tStart) / 0.16);
    const eased = easeOutCubic(elapsed);
    const shimmer =
      d.bright && elapsed < 1 ? Math.sin(elapsed * Math.PI) * 0.22 : 0;
    const alpha = Math.min(0.85, d.alpha * eased + shimmer);

    ctx.fillStyle = d.bright
      ? `rgba(236, 245, 255, ${alpha})`
      : `rgba(208, 224, 244, ${alpha})`;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Straight, razor-thin intersecting crystalline needles & micro-barbs
  ctx.lineCap = "round";
  for (let i = 0; i < needles.length; i++) {
    const n = needles[i];
    if (p <= n.tStart) continue;
    const raw = clamp01((p - n.tStart) / Math.max(0.01, n.tEnd - n.tStart));
    const u = easeOutQuad(raw);
    const curX = lerp(n.x0, n.x1, u);
    const curY = lerp(n.y0, n.y1, u);
    const tipGleam = raw < 1 ? Math.sin(raw * Math.PI) * 0.12 : 0;
    const baseAlpha = Math.min(0.75, n.alpha * (0.45 + 0.55 * u) + tipGleam);

    const grad = ctx.createLinearGradient(n.x0, n.y0, n.x1, n.y1);
    grad.addColorStop(0, `rgba(224, 238, 252, ${baseAlpha})`);
    grad.addColorStop(0.55, `rgba(204, 222, 244, ${baseAlpha * 0.45})`);
    grad.addColorStop(1, "rgba(204, 222, 244, 0)");

    ctx.strokeStyle = grad;
    ctx.lineWidth = n.width;
    ctx.beginPath();
    ctx.moveTo(n.x0, n.y0);
    ctx.lineTo(curX, curY);
    ctx.stroke();

    // Sprout tiny crystalline micro-barbs as the needle tip grows past them
    if (n.barbs.length > 0) {
      ctx.lineWidth = Math.max(0.32, n.width * 0.65);
      for (let b = 0; b < n.barbs.length; b++) {
        const barb = n.barbs[b];
        if (u <= barb.t) continue;
        const bu = easeOutCubic(clamp01((u - barb.t) / 0.22));
        const bx = lerp(n.x0, n.x1, barb.t);
        const by = lerp(n.y0, n.y1, barb.t);
        const ex = bx + Math.cos(barb.angle) * barb.len * bu;
        const ey = by + Math.sin(barb.angle) * barb.len * bu;

        ctx.strokeStyle = `rgba(216, 232, 248, ${baseAlpha * barb.alphaFactor * bu})`;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(ex, ey);
        ctx.stroke();
      }
    }
  }

  // 4. Razor-crisp 1px frosted border rim strictly along the frosted corners
  for (let i = 0; i < rimArcs.length; i++) {
    strokeCrispRim(ctx, scene, rimArcs[i], p);
  }

  ctx.restore();
}

export function Frost({ radius = 999 }: { radius?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let rafId = 0;
    let scene: FrostScene | null = null;
    let startTime: number | null = null;
    let completed = prefersReducedMotion;

    const paint = (progress: number) => {
      if (!scene) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderFrost(ctx, scene, progress, dpr);
    };

    const tick = (now: number) => {
      if (startTime === null) startTime = now;
      const elapsed = now - startTime - START_DELAY_MS;
      if (elapsed <= 0) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      const raw = clamp01(elapsed / EXPAND_DURATION_MS);
      const progress = 1 - (1 - raw) ** 2.2;
      paint(progress);

      if (raw < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        completed = true;
        rafId = 0;
      }
    };

    const resize = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w <= 4 || h <= 4) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);

      scene = buildFrostScene(w, h, radius);

      if (completed) {
        paint(1);
      } else if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [radius]);

  return (
    <canvas
      ref={ref}
      className="pointer-events-none absolute inset-0 z-0 h-full w-full rounded-full select-none"
    />
  );
}
