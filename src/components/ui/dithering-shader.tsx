"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface DitheringShaderProps {
  className?: string;
}

// Bayer 8x8 ordered dithering matrix (normalized 0..1)
const BAYER_8 = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
].map((row) => row.map((v) => (v + 0.5) / 64));

export const DitheringShader = ({ className }: DitheringShaderProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let time = 0;
    let width = 0;
    let height = 0;
    const dot = 6; // pixel size of each dither cell

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = "hsl(24 95% 53%)";

      const cols = Math.ceil(width / dot);
      const rows = Math.ceil(height / dot);

      for (let j = 0; j < rows; j++) {
        const y = j * dot;
        for (let i = 0; i < cols; i++) {
          const x = i * dot;

          // Wave surface: how far below the moving waterline this cell is
          const surface =
            height * 0.55 +
            Math.sin(x * 0.005 + time * 0.012) * height * 0.18 +
            Math.sin(x * 0.011 - time * 0.019) * height * 0.07;

          // 0 at the surface -> 1 deep below
          let coverage = (y - surface) / (height * 0.55);
          coverage = Math.max(0, Math.min(1, coverage));

          if (coverage <= 0) continue;

          const threshold = BAYER_8[j % 8]?.[i % 8];
          if (threshold !== undefined && coverage > threshold) {
            ctx.fillRect(x, y, dot, dot);
          }
        }
      }

      time += 1;
      raf = requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={cn("block h-full w-full", className)}
      aria-hidden="true"
    />
  );
};

export default DitheringShader;
