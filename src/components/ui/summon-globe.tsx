import { useCallback, useEffect, useRef, useState } from "react";
import createGlobe from "cobe";

export interface GlobeMarker {
  id: string;
  location: [number, number];
  label: string;
}

interface SummonGlobeProps {
  markers?: GlobeMarker[];
  className?: string;
  speed?: number;
}

const DEFAULT_MARKERS: GlobeMarker[] = [
  { id: "sf", location: [37.77, -122.42], label: "San Francisco" },
  { id: "nyc", location: [40.71, -74.01], label: "New York" },
  { id: "toronto", location: [43.65, -79.38], label: "Toronto" },
  { id: "mexico", location: [19.43, -99.13], label: "Mexico City" },
  { id: "saopaulo", location: [-23.55, -46.63], label: "Sao Paulo" },
  { id: "london", location: [51.51, -0.13], label: "London" },
  { id: "lisbon", location: [38.72, -9.14], label: "Lisbon" },
  { id: "berlin", location: [52.52, 13.4], label: "Berlin" },
  { id: "warsaw", location: [52.23, 21.01], label: "Warsaw" },
  { id: "lagos", location: [6.52, 3.38], label: "Lagos" },
  { id: "nairobi", location: [-1.29, 36.82], label: "Nairobi" },
  { id: "dubai", location: [25.2, 55.27], label: "Dubai" },
  { id: "bengaluru", location: [12.97, 77.59], label: "Bengaluru" },
  { id: "singapore", location: [1.35, 103.82], label: "Singapore" },
  { id: "tokyo", location: [35.68, 139.65], label: "Tokyo" },
  { id: "sydney", location: [-33.87, 151.21], label: "Sydney" },
];

const ACCENT: [number, number, number] = [0.976, 0.451, 0.086]; // #F97316

/**
 * Rotating globe with a SUMMON mark pinned to each active developer city.
 * Marker overlays are projected manually each frame so they track the
 * globe's rotation and fade out as they pass behind the horizon.
 */
export function SummonGlobe({ markers = DEFAULT_MARKERS, className = "", speed = 0.0075 }: SummonGlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const pinRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const dragOffset = useRef({ phi: 0, theta: 0 });
  const committed = useRef({ phi: 0, theta: 0 });
  const paused = useRef(false);

  // Rasterize the mascot SVG at a very low resolution for a hard, chunky pixel look.
  const [pixelSrc, setPixelSrc] = useState<string>("");
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const N = 14; // aggressive: 14x14 source grid
      const c = document.createElement("canvas");
      c.width = N;
      c.height = N;
      const ctx = c.getContext("2d");
      if (!ctx) return;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, 0, 0, N, N);
      // Posterize + alpha threshold for crisp blocks
      const data = ctx.getImageData(0, 0, N, N);
      const d = data.data;
      for (let i = 0; i < d.length; i += 4) {
        const a = d[i + 3];
        if (a === undefined) continue;
        d[i + 3] = a > 110 ? 255 : 0;
        d[i] = Math.round((d[i] ?? 0) / 64) * 64;
        d[i + 1] = Math.round((d[i + 1] ?? 0) / 64) * 64;
        d[i + 2] = Math.round((d[i + 2] ?? 0) / 64) * 64;
      }
      ctx.putImageData(data, 0, 0);
      try {
        setPixelSrc(c.toDataURL());
      } catch {
        setPixelSrc("");
      }
    };

    img.src = "/logos/summon-guy.svg";
  }, []);



  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    pointerStart.current = { x: e.clientX, y: e.clientY };
    paused.current = true;
    if (canvasRef.current) canvasRef.current.style.cursor = "grabbing";
  }, []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!pointerStart.current) return;
      dragOffset.current = {
        phi: (e.clientX - pointerStart.current.x) / 300,
        theta: (e.clientY - pointerStart.current.y) / 1000,
      };
    };
    const onUp = () => {
      if (pointerStart.current) {
        committed.current.phi += dragOffset.current.phi;
        committed.current.theta += dragOffset.current.theta;
        dragOffset.current = { phi: 0, theta: 0 };
      }
      pointerStart.current = null;
      paused.current = false;
      if (canvasRef.current) canvasRef.current.style.cursor = "grab";
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let globe: ReturnType<typeof createGlobe> | null = null;
    let raf = 0;
    let phi = 0;
    let size = 0;
    let ro: ResizeObserver | null = null;

    const project = (lat: number, lon: number, curPhi: number, theta: number) => {
      const la = (lat * Math.PI) / 180;
      const lo = (lon * Math.PI) / 180;
      // Matches cobe's internal orientation (calibrated): +x right, +y up, +z toward camera.
      const x0 = Math.cos(la) * Math.cos(lo);
      const y0 = Math.sin(la);
      const z0 = -Math.cos(la) * Math.sin(lo);
      // rotate around Y by phi
      const xr = x0 * Math.cos(curPhi) + z0 * Math.sin(curPhi);
      const zr = -x0 * Math.sin(curPhi) + z0 * Math.cos(curPhi);
      // tilt around X by theta
      const y = y0 * Math.cos(theta) - zr * Math.sin(theta);
      const z = zr * Math.cos(theta) + y0 * Math.sin(theta);
      return { x: xr, y, z };
    };

    const init = () => {
      size = canvas.offsetWidth;
      if (!size || globe) return;

      globe = createGlobe(canvas, {
        devicePixelRatio: Math.min(window.devicePixelRatio || 1, 2),
        width: size * 2,
        height: size * 2,
        phi: 0,
        theta: 0.2,
        dark: 1,
        diffuse: 1.2,
        mapSamples: 16000,
        mapBrightness: 6,
        baseColor: [0.22, 0.22, 0.25],
        markerColor: ACCENT,
        glowColor: [0.32, 0.19, 0.11],
        markerElevation: 0,
        markers: markers.map((m) => ({ location: m.location, size: 0.035 })),
        opacity: 0.95,
      });

      const animate = () => {
        if (!paused.current) phi += speed;
        const curPhi = phi + committed.current.phi + dragOffset.current.phi;
        const theta = 0.2 + committed.current.theta + dragOffset.current.theta;
        globe!.update({ phi: curPhi, theta });

        const r = size / 2;
        for (const m of markers) {
          const el = pinRefs.current[m.id];
          if (!el) continue;
          const p = project(m.location[0], m.location[1], curPhi, theta);
          const visible = p.z > 0.08;
          el.style.opacity = visible ? String(Math.min(1, (p.z - 0.08) * 3.2)) : "0";
          const scale = 0.72 + p.z * 0.34;
          el.style.transform = `translate(-50%, -50%) translate(${p.x * r * 0.8}px, ${-p.y * r * 0.8}px) scale(${scale})`;
        }
        raf = requestAnimationFrame(animate);
      };
      animate();
      canvas.style.opacity = "1";
    };

    if (canvas.offsetWidth > 0) init();
    ro = new ResizeObserver(() => {
      if (!globe && canvas.offsetWidth > 0) init();
    });
    ro.observe(canvas);

    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      globe?.destroy();
    };
  }, [markers, speed]);

  return (
    <div className={`relative mx-auto aspect-square w-full max-w-[520px] ${className}`}>
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        className="h-full w-full cursor-grab opacity-0 transition-opacity duration-700 [contain:layout_paint_size]"
        style={{ touchAction: "pan-y" }}
      />
      <div ref={overlayRef} className="pointer-events-none absolute inset-0">
        {markers.map((m) => (
          <div
            key={m.id}
            ref={(el) => {
              pinRefs.current[m.id] = el;
            }}
            title={m.label}
            className="absolute left-1/2 top-1/2 flex h-8 w-8 items-center justify-center opacity-0 will-change-transform"
          >
            <img
              src={pixelSrc || "/logos/summon-guy.svg"}
              alt=""
              className="h-7 w-7 [image-rendering:pixelated]"
              style={{ filter: "drop-shadow(0 0 6px hsl(var(--accent)/0.85)) drop-shadow(0 0 14px hsl(var(--accent)/0.5))" }}
              draggable={false}
            />
          </div>
        ))}
      </div>

    </div>
  );
}

export default SummonGlobe;
