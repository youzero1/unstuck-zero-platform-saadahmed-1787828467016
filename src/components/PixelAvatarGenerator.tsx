import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PixelRobot, PixelCheck, PixelStar } from "@/components/PixelIcons";

// 3 retro color palettes
const PALETTES = {
  classic: {
    name: "Classic 8-Bit",
    colors: [
      [0,0,0],[29,43,83],[126,37,83],[0,135,81],
      [171,82,54],[95,87,79],[194,195,199],[255,241,232],
      [255,0,77],[255,163,0],[255,236,39],[0,228,54],
      [41,173,255],[131,118,156],[255,119,168],[255,204,170],
    ],
  },
  gameboy: {
    name: "Game Boy",
    colors: [
      [15,56,15],[48,98,48],[139,172,15],[155,188,15],
      [8,24,32],[52,104,86],[107,142,35],[202,220,159],
    ],
  },
  summon: {
    name: "SUMMON",
    colors: [
      [10,10,10],[26,26,26],[51,51,51],[80,80,80],
      [249,115,22],[234,88,12],[194,65,12],[124,45,18],
      [255,237,213],[255,200,150],[255,255,255],[180,83,9],
      [30,30,30],[60,60,60],[140,80,30],[255,160,60],
    ],
  },
};

type PaletteKey = keyof typeof PALETTES;

function nearestColor(r: number, g: number, b: number, palette: number[][]) {
  let minDist = Infinity;
  let best = palette[0]!;
  for (const c of palette) {
    const dr = r - c[0]!, dg = g - c[1]!, db = b - c[2]!;
    const d = dr * dr + dg * dg + db * db;
    if (d < minDist) { minDist = d; best = c; }
  }
  return best;
}

function pixelate(
  img: HTMLImageElement,
  canvas: HTMLCanvasElement,
  pixelSize: number,
  palette: number[][]
) {
  const size = 256;
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  // Draw image centered/cropped to square
  const s = Math.min(img.width, img.height);
  const sx = (img.width - s) / 2;
  const sy = (img.height - s) / 2;
  ctx.drawImage(img, sx, sy, s, s, 0, 0, size, size);

  const imageData = ctx.getImageData(0, 0, size, size);
  const data = imageData.data;

  // Sample and quantize
  ctx.clearRect(0, 0, size, size);
  for (let y = 0; y < size; y += pixelSize) {
    for (let x = 0; x < size; x += pixelSize) {
      // Average the block
      let rSum = 0, gSum = 0, bSum = 0, count = 0;
      for (let dy = 0; dy < pixelSize && y + dy < size; dy++) {
        for (let dx = 0; dx < pixelSize && x + dx < size; dx++) {
          const i = ((y + dy) * size + (x + dx)) * 4;
          rSum += data[i]!; gSum += data[i+1]!; bSum += data[i+2]!; count++;
        }
      }
      const [cr, cg, cb] = nearestColor(
        Math.round(rSum / count),
        Math.round(gSum / count),
        Math.round(bSum / count),
        palette
      );
      ctx.fillStyle = `rgb(${cr},${cg},${cb})`;
      ctx.fillRect(x, y, pixelSize, pixelSize);
    }
  }
}

interface Props {
  onSelect: (blob: Blob) => void;
  onCancel: () => void;
  file: File;
}

export default function PixelAvatarGenerator({ onSelect, onCancel, file }: Props) {
  const [imgSrc, setImgSrc] = useState<string | null>(null);
  const [selected, setSelected] = useState<PaletteKey | null>(null);
  const canvasRefs = useRef<Record<PaletteKey, HTMLCanvasElement | null>>({
    classic: null, gameboy: null, summon: null,
  });
  const imgRef = useRef<HTMLImageElement | null>(null);

  // Load the file
  useEffect(() => {
    const url = URL.createObjectURL(file);
    setImgSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  // Render all 3 styles once image loads
  const handleImageLoad = useCallback(() => {
    const img = imgRef.current;
    if (!img) return;
    const pixelSize = 8; // 256/8 = 32x32 pixel grid
    for (const key of Object.keys(PALETTES) as PaletteKey[]) {
      const canvas = canvasRefs.current[key];
      if (canvas) pixelate(img, canvas, pixelSize, PALETTES[key].colors);
    }
  }, []);

  const handleConfirm = useCallback(() => {
    if (!selected) return;
    const canvas = canvasRefs.current[selected];
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (blob) onSelect(blob);
    }, "image/png");
  }, [selected, onSelect]);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-xs p-4"
        onClick={onCancel}
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-card border border-border rounded-2xl p-6 max-w-md w-full space-y-5"
        >
          <div className="text-center">
            <h3 className="font-pixel text-xl font-bold text-foreground">
              Pick Your 8-Bit Look
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              No real pics needed, go full retro
            </p>
          </div>

          {/* Hidden image for processing */}
          {imgSrc && (
            <img
              ref={imgRef}
              src={imgSrc}
              onLoad={handleImageLoad}
              className="hidden"
              crossOrigin="anonymous"
            />
          )}

          {/* 3 options */}
          <div className="grid grid-cols-3 gap-3">
            {(Object.keys(PALETTES) as PaletteKey[]).map((key) => (
              <button
                key={key}
                onClick={() => setSelected(key)}
                className={`relative flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all ${
                  selected === key
                    ? "border-accent bg-accent/10 scale-105"
                    : "border-border hover:border-accent/50"
                }`}
              >
                <canvas
                  ref={(el) => { canvasRefs.current[key] = el; }}
                  className="w-20 h-20 rounded-lg image-rendering-pixelated"
                  style={{ imageRendering: "pixelated" }}
                />
                <span className="text-xs font-bold text-foreground">
                  {PALETTES[key].name}
                </span>
                {selected === key && (
                  <motion.div
                    layoutId="selected-check"
                    className="absolute -top-1.5 -right-1.5 w-6 h-6 bg-accent rounded-full flex items-center justify-center"
                  >
                    <PixelCheck size={12} white />
                  </motion.div>
                )}
              </button>
            ))}
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={onCancel}
              className="flex-1 py-2.5 px-4 rounded-xl border border-border text-sm font-medium text-muted-foreground hover:bg-muted transition-colors"
            >
              Use Original
            </button>
            <button
              onClick={handleConfirm}
              disabled={!selected}
              className="flex-1 py-2.5 px-4 rounded-xl bg-accent text-white text-sm font-bold hover:bg-accent/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Go Retro
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
