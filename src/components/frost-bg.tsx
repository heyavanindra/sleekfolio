"use client";

import { useEffect, useRef } from "react";

const INK = "190,205,235";
const STEP = 3; // px grown per frame
const BARB = Math.PI / 3; // ice branches at 60 degrees

type Tip = {
  x: number;
  y: number;
  angle: number;
  life: number;
  total: number;
  alpha: number;
  depth: number;
};

export function FrostBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);
    ctx.lineWidth = 0.6;

    const reach = Math.min(520, Math.max(w, h) * 0.45);
    let tips: Tip[] = [];
    let raf = 0;

    const tip = (
      x: number,
      y: number,
      angle: number,
      life: number,
      alpha: number,
      depth: number,
    ) => tips.push({ x, y, angle, life, total: life, alpha, depth });

    // [corner x, corner y, direction along x, direction along y, strength]
    for (const [cx, cy, sx, sy, strength] of [
      [w, 0, -1, 1, 1],
      [0, h, 1, -1, 0.7],
    ]) {
      const size = reach * strength;

      // fine dust
      for (let i = 0; i < size * 2; i++) {
        const a = (Math.random() * Math.PI) / 2;
        const d = Math.random() ** 1.3 * size;
        ctx.fillStyle = `rgba(${INK},${(1 - d / size) * Math.random() * 0.45})`;
        ctx.fillRect(
          cx + sx * Math.cos(a) * d,
          cy + sy * Math.sin(a) * d,
          1,
          1,
        );
      }

      // needles rooted along the two edges, longest at the corner
      for (let d = 0; d < size; d += 8 + Math.random() * 18) {
        const near = 1 - d / size;
        const life = () => 15 + Math.random() * 130 * near;
        const jitter = () => (Math.random() - 0.5) * 0.9;
        const down = sy > 0 ? Math.PI / 2 : -Math.PI / 2;
        const across = sx > 0 ? 0 : Math.PI;
        tip(cx + sx * d, cy, down + jitter(), life(), 0.4 * near * strength, 0);
        tip(
          cx,
          cy + sy * d,
          across + jitter(),
          life(),
          0.4 * near * strength,
          0,
        );
      }
    }

    const grow = () => {
      const current = tips;
      tips = [];
      for (const t of current) {
        const x = t.x + Math.cos(t.angle) * STEP;
        const y = t.y + Math.sin(t.angle) * STEP;
        ctx.strokeStyle = `rgba(${INK},${t.alpha * (0.25 + 0.75 * (t.life / t.total))})`;
        ctx.beginPath();
        ctx.moveTo(t.x, t.y);
        ctx.lineTo(x, y);
        ctx.stroke();

        // side barbs, shorter toward the end of the needle
        if (t.depth < 2 && Math.random() < 0.3) {
          for (const turn of [-BARB, BARB]) {
            tip(
              x,
              y,
              t.angle + turn,
              t.life * 0.3,
              t.alpha * 0.75,
              t.depth + 1,
            );
          }
        }

        if (t.life > STEP) tips.push({ ...t, x, y, life: t.life - STEP });
      }
    };

    const frame = () => {
      grow();
      if (tips.length) raf = requestAnimationFrame(frame);
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      while (tips.length) grow();
    } else {
      raf = requestAnimationFrame(frame);
    }

    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 print:hidden"
      aria-hidden="true"
    >
      <canvas ref={ref} className="block size-full" />
    </div>
  );
}
