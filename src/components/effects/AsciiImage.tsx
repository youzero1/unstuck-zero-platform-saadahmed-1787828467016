import { useEffect, useRef } from "react";

// Ordered-dither (Bayer 4x4) threshold map
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/**
 * Canvas2D recreation of the 21st.dev "Custom ASCII art" effect.
 * Configured for: renderMode "lines", cellSize 5, contrast 158, density 20,
 * bgMode "original" @ 71% opacity, animated shimmer.
 */

type Props = {
  src: string;
  className?: string;
  cellSize?: number;
  contrast?: number;
  brightness?: number;
  density?: number;
  coverage?: number;
  bgOpacity?: number;
  invert?: boolean;
  animSpeed?: number;
  animIntensity?: number;
  saturation?: number;
  grayscale?: number;
  /** 0–100: gentle ordered-dither / film-grain shimmer over the grid */
  dither?: number;
};

export default function AsciiImage({
  src,
  className,
  cellSize = 5,
  contrast = 158,
  brightness = 0,
  density = 20,
  coverage = 100,
  bgOpacity = 71,
  invert = false,
  animSpeed = 100,
  animIntensity = 60,
  saturation = 100,
  grayscale = 0,
  dither = 45,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let disposed = false;
    let ro: ResizeObserver | null = null;

    const img = new Image();
    if (/^https?:/i.test(src)) img.crossOrigin = "anonymous";

    const sample = document.createElement("canvas");
    const sctx = sample.getContext("2d", { willReadFrequently: true });

    let cols = 0;
    let rows = 0;
    let cells: { r: number; g: number; b: number; lum: number }[] = [];

    const buildGrid = (w: number, h: number) => {
      if (!sctx || !w || !h) return;
      cols = Math.max(1, Math.floor(w / cellSize));
      rows = Math.max(1, Math.floor(h / cellSize));
      sample.width = cols;
      sample.height = rows;
      sctx.clearRect(0, 0, cols, rows);
      // cover-fit the source into the sample grid
      const sr = img.width / img.height;
      const dr = w / h;
      let sw = img.width;
      let sh = img.height;
      let sx = 0;
      let sy = 0;
      if (sr > dr) {
        sw = img.height * dr;
        sx = (img.width - sw) / 2;
      } else {
        sh = img.width / dr;
        sy = (img.height - sh) / 2;
      }
      sctx.drawImage(img, sx, sy, sw, sh, 0, 0, cols, rows);
      const data = sctx.getImageData(0, 0, cols, rows).data;

      const c = (contrast / 100) ** 2;
      const b = brightness / 100;

      cells = new Array(cols * rows);
      for (let i = 0; i < cols * rows; i++) {
        let r = data[i * 4]! / 255;
        let g = data[i * 4 + 1]! / 255;
        let bl = data[i * 4 + 2]! / 255;

        // brightness + contrast
        r = (r - 0.5) * c + 0.5 + b;
        g = (g - 0.5) * c + 0.5 + b;
        bl = (bl - 0.5) * c + 0.5 + b;

        let lum = 0.2126 * r + 0.7152 * g + 0.0722 * bl;

        // saturation / grayscale
        const s = saturation / 100;
        r = lum + (r - lum) * s;
        g = lum + (g - lum) * s;
        bl = lum + (bl - lum) * s;
        const gs = grayscale / 100;
        r = r + (lum - r) * gs;
        g = g + (lum - g) * gs;
        bl = bl + (lum - bl) * gs;

        if (invert) lum = 1 - lum;
        lum = Math.min(1, Math.max(0, lum));

        cells[i] = {
          r: Math.min(255, Math.max(0, r * 255)),
          g: Math.min(255, Math.max(0, g * 255)),
          b: Math.min(255, Math.max(0, bl * 255)),
          lum,
        };
      }
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      if (!w || !h) return;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildGrid(w, h);
    };

    const draw = (t: number) => {
      if (disposed) return;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      // 1. background layer, original photo at bgOpacity
      if (bgOpacity > 0 && img.complete) {
        ctx.save();
        ctx.globalAlpha = bgOpacity / 100;
        const sr = img.width / img.height;
        const dr = w / h;
        let dw = w;
        let dh = h;
        if (sr > dr) dw = h * sr;
        else dh = w / sr;
        ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
        ctx.restore();
      }

      // 3. "lines" render mode, horizontal stroke per cell, length by luminance
      const time = (t / 1000) * (animSpeed / 100);
      const shimmer = animIntensity / 100;
      const maxCells = Math.floor(cols * rows * (coverage / 100));
      const dens = density / 100;
      const dith = dither / 100;
      // slow drift so the ordered dither breathes instead of sitting static
      const ox = Math.floor(time * 1.1) & 3;
      const oy = Math.floor(time * 0.7) & 3;
      const grainT = time * 3.7;

      ctx.save();
      // additive so the scan lines visibly brighten and pulse over the photo
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";

      let drawn = 0;
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          if (drawn++ > maxCells) break;
          const cell = cells[y * cols + x];
          if (!cell) continue;

          // shimmer: travelling wave + slow counter-wave for a living surface
          const wave = Math.sin(x * 0.18 + y * 0.06 - time * 2.6) * 0.5 + 0.5;
          const wave2 = Math.sin(y * 0.22 - x * 0.04 + time * 1.3) * 0.5 + 0.5;
          const pulse = 1 + shimmer * (wave * 0.85 + wave2 * 0.45 - 0.55);
          let lum = Math.min(1, Math.max(0, cell.lum * pulse + 0.08));

          // gentle ordered dither (Bayer 4x4) + soft animated grain
          if (dith > 0) {
            const bayer = BAYER[((y + oy) & 3) * 4 + ((x + ox) & 3)]! / 16 - 0.5;
            const grain =
              (Math.sin((x * 12.9898 + y * 78.233 + grainT) * 43758.5453) % 1 + 1) % 1 - 0.5;
            lum = Math.min(1, Math.max(0, lum + (bayer * 0.16 + grain * 0.07) * dith));
          }

          const len = cellSize * (0.25 + lum * (0.75 + dens));
          const alpha = (0.12 + lum * 0.5) * (0.55 + 0.45 * wave);
          const px = x * cellSize;
          const py = y * cellSize + cellSize / 2;

          ctx.strokeStyle = `rgba(${cell.r | 0},${cell.g | 0},${cell.b | 0},${alpha})`;
          ctx.lineWidth = Math.max(0.6, cellSize * 0.4 * (0.5 + lum * 0.5));
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + len, py);
          ctx.stroke();
        }
      }
      ctx.restore();

      raf = requestAnimationFrame(draw);
    };

    const start = () => {
      if (disposed) return;
      resize();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(draw);
      if (canvas.parentElement && "ResizeObserver" in window && !ro) {
        ro = new ResizeObserver(() => resize());
        ro.observe(canvas.parentElement);
      }
    };

    img.onload = start;
    img.onerror = () => console.warn("AsciiImage: failed to load", src);
    img.src = src;
    if (img.complete && img.naturalWidth) start();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro?.disconnect();
    };
  }, [src, cellSize, contrast, brightness, density, coverage, bgOpacity, invert, animSpeed, animIntensity, saturation, grayscale, dither]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
