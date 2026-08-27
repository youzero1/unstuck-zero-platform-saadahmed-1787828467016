import { useEffect, useRef } from "react";

interface CursorDitherTrailProps {
  trailColor?: string;
  dotSize?: number;
  fadeDuration?: number;
  className?: string;
}

function hexToRgb(hex: string) {
  const normalized = hex.replace("#", "");
  const value = parseInt(
    normalized.length === 3
      ? normalized
          .split("")
          .map((char) => `${char}${char}`)
          .join("")
      : normalized,
    16,
  );

  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255,
  };
}

export function CursorDitherTrail({
  trailColor = "#F97316",
  dotSize = 4,
  fadeDuration = 800,
  className = "h-full w-full",
}: CursorDitherTrailProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    let animationFrame = 0;
    let width = 0;
    let height = 0;
    let lastTime = performance.now();
    const { r, g, b } = hexToRgb(trailColor);

    const resize = () => {
      const pixelRatio = window.devicePixelRatio || 1;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.floor(width * pixelRatio);
      canvas.height = Math.floor(height * pixelRatio);
      ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    };

    const paintDot = (x: number, y: number) => {
      const ditherPattern = (Math.floor(x / dotSize) + Math.floor(y / dotSize)) % 3;
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${ditherPattern === 0 ? 0.95 : 0.55})`;
      ctx.fillRect(x, y, dotSize, dotSize);
    };

    const fade = () => {
      const now = performance.now();
      const delta = now - lastTime;
      lastTime = now;

      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = `rgba(0, 0, 0, ${Math.min(delta / fadeDuration, 0.16)})`;
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = "source-over";

      animationFrame = requestAnimationFrame(fade);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const rect = canvas.getBoundingClientRect();
      const x = Math.floor((event.clientX - rect.left) / dotSize) * dotSize;
      const y = Math.floor((event.clientY - rect.top) / dotSize) * dotSize;

      paintDot(x, y);
      paintDot(x - dotSize * 2, y + dotSize);
      paintDot(x + dotSize, y - dotSize * 2);
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", handlePointerMove);
    animationFrame = requestAnimationFrame(fade);

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handlePointerMove);
    };
  }, [trailColor, dotSize, fadeDuration]);

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}

export default CursorDitherTrail;
