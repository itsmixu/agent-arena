"use client";

import { useEffect, useRef } from "react";

type Props = { left: string; right: string; bg: string; angle: number; igniteMs: number; className?: string };

function hex(c: string) {
  const n = parseInt(c.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}

function ramp(color: string, bg: string) {
  const c = hex(color), b = hex(bg), hot = [255, 214, 90], white = [255, 248, 225];
  const mid = c.map((v, i) => b[i] + (v - b[i]) * 0.35);
  const warm = c.map((v, i) => v + (hot[i] - v) * 0.65);
  const stops: [number, number[]][] = [[0, b], [0.3, mid], [0.55, c], [0.82, warm], [1, white]];
  const out: number[][] = [];
  for (let i = 0; i <= 36; i++) {
    const t = i / 36;
    let k = 0;
    while (k < stops.length - 2 && t > stops[k + 1][0]) k++;
    const [t0, a] = stops[k], [t1, z] = stops[k + 1];
    const f = Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
    out.push(a.map((v, j) => Math.round(v + (z[j] - v) * f)));
  }
  return out;
}

/** VS-screen flames: "doom fire" on a small grid, each side of the blade tinted its own colour. */
export default function Fire({ left, right, bg, angle, igniteMs, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const W = 180, H = 114;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d")!;
    const img = ctx.createImageData(W, H);
    const fire = new Uint8Array(W * H);
    const palL = ramp(left, bg), palR = ramp(right, bg);
    const side = new Uint8Array(W * H), dim = new Float32Array(W * H);
    const a = (angle * Math.PI) / 180, dx = Math.cos(a), dy = Math.sin(a);
    const asp = innerWidth / innerHeight;
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const px = (x / W - 0.5) * asp, py = y / H - 0.5, i = y * W + x;
        side[i] = px * dy - py * dx < 0 ? 0 : 1;
        const r = Math.hypot(px / asp / 0.42, py / 0.5);
        dim[i] = Math.min(1, 0.25 + 0.75 * Math.max(0, r - 0.35));
      }
    const src = new Float32Array(W);
    for (let x = 0; x < W; x++) src[x] = 0.55 + 0.45 * Math.abs(x / W - 0.5) * 2;

    const t0 = performance.now();
    let raf = 0, last = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (document.hidden || now - last < 33) return;
      last = now;
      const lit = now - t0 >= igniteMs ? 36 : 0;
      for (let x = 0; x < W; x++) fire[(H - 1) * W + x] = Math.round(lit * src[x] * (0.85 + Math.random() * 0.15));
      for (let x = 0; x < W; x++)
        for (let y = 1; y < H; y++) {
          const i = y * W + x, p = fire[i];
          if (!p) { fire[i - W] = 0; continue; }
          const r = (Math.random() * 3) | 0, d = i - W + r - 1;
          fire[d < 0 ? 0 : d] = Math.max(0, p - (r & 1));
        }
      const data = img.data;
      for (let i = 0; i < W * H; i++) {
        const c = (side[i] ? palR : palL)[Math.min(36, Math.round(fire[i] * dim[i]))];
        data[i * 4] = c[0]; data[i * 4 + 1] = c[1]; data[i * 4 + 2] = c[2]; data[i * 4 + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [left, right, bg, angle, igniteMs]);

  return <canvas ref={ref} className={className} aria-hidden />;
}
