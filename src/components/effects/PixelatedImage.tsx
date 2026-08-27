import { useEffect, useRef, useState } from "react";

type Props = {
  src: string;
  alt: string;
  className?: string;
  /** Width of the low-res buffer in pixels. Smaller = chunkier. */
  resolution?: number;
  /** Number of levels per channel for colour quantisation. */
  levels?: number;
  /** 0-1 mix of the brand accent tint over the image. */
  tint?: number;
};

/**
 * Draws an image through a tiny offscreen buffer so it comes back as hard
 * pixel blocks, then quantises the palette and adds a light scanline pass.
 * Renders as a plain <img> until the canvas is ready so SSR stays happy.
 */
export default function PixelatedImage({
  src,
  alt,
  className,
  resolution = 96,
  levels = 6,
  tint = 0.14,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = src;

    img.onload = () => {
      if (cancelled) return;
      const ratio = img.height / img.width || 0.625;
      const w = resolution;
      const h = Math.max(1, Math.round(resolution * ratio));

      const buf = document.createElement("canvas");
      buf.width = w;
      buf.height = h;
      const bctx = buf.getContext("2d", { willReadFrequently: true });
      if (!bctx) return;
      bctx.drawImage(img, 0, 0, w, h);

      const data = bctx.getImageData(0, 0, w, h);
      const px = data.data;
      const step = 255 / (levels - 1);
      for (let i = 0; i < px.length; i += 4) {
        // quantise
        let r = Math.round((px[i] ?? 0) / step) * step;
        let g = Math.round((px[i + 1] ?? 0) / step) * step;
        let b = Math.round((px[i + 2] ?? 0) / step) * step;
        // gentle warm accent tint (brand orange)
        r = r + (249 - r) * tint;
        g = g + (115 - g) * tint;
        b = b + (22 - b) * tint;
        px[i] = r;
        px[i + 1] = g;
        px[i + 2] = b;
      }
      bctx.putImageData(data, 0, 0);

      const scale = 8;
      canvas.width = w * scale;
      canvas.height = h * scale;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(buf, 0, 0, canvas.width, canvas.height);

      // scanlines
      ctx.fillStyle = "rgba(0,0,0,0.16)";
      for (let y = 0; y < canvas.height; y += scale * 2) {
        ctx.fillRect(0, y, canvas.width, Math.max(1, Math.round(scale / 2)));
      }
      setReady(true);
    };

    return () => {
      cancelled = true;
    };
  }, [src, resolution, levels, tint]);

  return (
    <div className={className}>
      <div className="relative h-full w-full overflow-hidden">
        {!ready && (
          <img
            src={src}
            alt={alt}
            loading="lazy"
            className="h-full w-full object-cover opacity-70"
          />
        )}
        <canvas
          ref={canvasRef}
          aria-label={alt}
          role="img"
          className={`h-full w-full object-cover transition-opacity duration-500 ${ready ? "opacity-100" : "absolute inset-0 opacity-0"}`}
          style={{ imageRendering: "pixelated" }}
        />
      </div>
    </div>
  );
}
