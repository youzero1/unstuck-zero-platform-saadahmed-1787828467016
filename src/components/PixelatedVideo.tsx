import { useEffect, useRef } from "react";

interface PixelatedVideoProps {
  src: string;
  /** Horizontal resolution of the downsampled buffer. Lower = chunkier pixels. */
  pixelWidth?: number;
  className?: string;
  ariaLabel?: string;
}

/**
 * Renders a video through a low-res canvas buffer, then upscales it with
 * nearest-neighbour sampling for a true pixelated (retro) look.
 */
export default function PixelatedVideo({
  src,
  pixelWidth = 160,
  className = "",
  ariaLabel,
}: PixelatedVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;

    const draw = () => {
      raf = requestAnimationFrame(draw);
      if (video.readyState < 2 || !video.videoWidth) return;

      const ratio = video.videoHeight / video.videoWidth;
      const w = pixelWidth;
      const h = Math.max(1, Math.round(pixelWidth * ratio));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(video, 0, 0, w, h);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [pixelWidth, src]);

  return (
    <>
      <video
        ref={videoRef}
        src={src}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-label={ariaLabel}
        className="pointer-events-none absolute h-px w-px opacity-0"
      />
      <canvas
        ref={canvasRef}
        aria-hidden
        className={className}
        style={{ imageRendering: "pixelated" }}
      />
    </>
  );
}
