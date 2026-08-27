import { useEffect, useRef } from "react";

const PIXEL_MAP = {
  A: [[0, 1, 1, 0], [1, 0, 0, 1], [1, 1, 1, 1], [1, 0, 0, 1], [1, 0, 0, 1]],
  D: [[1, 1, 1, 0], [1, 0, 0, 1], [1, 0, 0, 1], [1, 0, 0, 1], [1, 1, 1, 0]],
  E: [[1, 1, 1, 1], [1, 0, 0, 0], [1, 1, 1, 1], [1, 0, 0, 0], [1, 1, 1, 1]],
  G: [[1, 1, 1, 1, 1], [1, 0, 0, 0, 0], [1, 0, 1, 1, 1], [1, 0, 0, 0, 1], [1, 1, 1, 1, 1]],
  H: [[1, 0, 0, 1], [1, 0, 0, 1], [1, 1, 1, 1], [1, 0, 0, 1], [1, 0, 0, 1]],
  I: [[1, 1, 1], [0, 1, 0], [0, 1, 0], [0, 1, 0], [1, 1, 1]],
  L: [[1, 0, 0, 0], [1, 0, 0, 0], [1, 0, 0, 0], [1, 0, 0, 0], [1, 1, 1, 1]],
  M: [[1, 0, 0, 0, 1], [1, 1, 0, 1, 1], [1, 0, 1, 0, 1], [1, 0, 0, 0, 1], [1, 0, 0, 0, 1]],
  N: [[1, 0, 0, 0, 1], [1, 1, 0, 0, 1], [1, 0, 1, 0, 1], [1, 0, 0, 1, 1], [1, 0, 0, 0, 1]],
  O: [[1, 1, 1, 1], [1, 0, 0, 1], [1, 0, 0, 1], [1, 0, 0, 1], [1, 1, 1, 1]],
  P: [[1, 1, 1, 1], [1, 0, 0, 1], [1, 1, 1, 1], [1, 0, 0, 0], [1, 0, 0, 0]],
  R: [[1, 1, 1, 1], [1, 0, 0, 1], [1, 1, 1, 1], [1, 0, 1, 0], [1, 0, 0, 1]],
  S: [[1, 1, 1, 1], [1, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 1], [1, 1, 1, 1]],
  T: [[1, 1, 1, 1, 1], [0, 0, 1, 0, 0], [0, 0, 1, 0, 0], [0, 0, 1, 0, 0], [0, 0, 1, 0, 0]],
  U: [[1, 0, 0, 1], [1, 0, 0, 1], [1, 0, 0, 1], [1, 0, 0, 1], [1, 1, 1, 1]],
  Y: [[1, 0, 0, 0, 1], [0, 1, 0, 1, 0], [0, 0, 1, 0, 0], [0, 0, 1, 0, 0], [0, 0, 1, 0, 0]],
} as const;

type Letter = keyof typeof PIXEL_MAP;

interface Pixel {
  x: number;
  y: number;
  size: number;
  hit: boolean;
  target?: { x: number; y: number; size: number };
  state?: "idle" | "breaking" | "assembling";
  vx?: number;
  vy?: number;
  rotation?: number;
  vr?: number;
  opacity?: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface Ball {
  x: number;
  y: number;
  dx: number;
  dy: number;
  radius: number;
}

interface Paddle {
  x: number;
  y: number;
  width: number;
  height: number;
  isVertical: boolean;
  glow: number;
}

const LETTER_SPACING = 1;
const WORD_SPACING = 3;
const START_LINES = ["PROMPTING", "IS ALL YOU NEED"];
const FINAL_LINES = ["HUMAN", "IS ALL YOU NEED"];

function lineWidth(line: string, size: number) {
  return line.split(" ").reduce((lineTotal, word, wordIndex) => {
    const wordWidth = word.split("").reduce((total, letter, index) => {
      const map = PIXEL_MAP[letter as Letter];
      return total + (map?.[0]?.length ?? 0) * size + (index > 0 ? LETTER_SPACING * size : 0);
    }, 0);

    return lineTotal + wordWidth + (wordIndex > 0 ? WORD_SPACING * size : 0);
  }, 0);
}

function createTextPixels(lines: string[], width: number, height: number, scale: number) {
  const baseLarge = 8 * scale;
  const baseSmall = 4.8 * scale;
  const rawWidth = Math.max(lineWidth(lines[0]!, baseLarge), lineWidth(lines[1]!, baseSmall));
  const fit = Math.min(1.7, (width * 0.66) / rawWidth);
  const large = baseLarge * fit;
  const small = baseSmall * fit;
  const gap = 5.5 * large;
  const totalHeight = 5 * large + gap + 5 * small;
  let y = (height - totalHeight) / 2;
  const pixels: Pixel[] = [];

  lines.forEach((line, lineIndex) => {
    const size = lineIndex === 0 ? large : small;
    let x = (width - lineWidth(line, size)) / 2;

    line.split(" ").forEach((word, wordIndex) => {
      if (wordIndex > 0) x += WORD_SPACING * size;

      word.split("").forEach((letter, letterIndex) => {
        if (letterIndex > 0) x += LETTER_SPACING * size;

        const map = PIXEL_MAP[letter as Letter];
        if (!map) return;

        map.forEach((row, rowIndex) => {
          row.forEach((filled, colIndex) => {
            if (filled) {
              pixels.push({
                x: x + colIndex * size,
                y: y + rowIndex * size,
                size,
                hit: false,
                opacity: 1,
              });
            }
          });
        });

        x += map[0].length * size;
      });
    });

    y += lineIndex === 0 ? 5 * large + gap : 0;
  });

  return pixels;
}

export function HumanBreakoutHero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | undefined>(undefined);
  const pixelsRef = useRef<Pixel[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const ballRef = useRef<Ball>({ x: 0, y: 0, dx: 0, dy: 0, radius: 0 });
  const paddlesRef = useRef<Paddle[]>([]);
  const resolvedRef = useRef(false);
  const resolvedAtRef = useRef(0);
  const startedAtRef = useRef(0);
  const shakeRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const resetScene = (width: number, height: number) => {
      const scale = Math.min(width / 780, height / 560);
      const ballSpeed = Math.max(4.2, 6.8 * scale);
      const paddleThickness = Math.max(8, 13 * scale);
      const paddleLength = Math.max(74, 118 * scale);

      pixelsRef.current = createTextPixels(prefersReducedMotion ? FINAL_LINES : START_LINES, width, height, scale);
      particlesRef.current = [];
      resolvedRef.current = prefersReducedMotion;
      resolvedAtRef.current = prefersReducedMotion ? performance.now() : 0;
      startedAtRef.current = performance.now();
      shakeRef.current = 0;
      ballRef.current = {
        x: width * 0.84,
        y: height * 0.18,
        dx: -ballSpeed,
        dy: ballSpeed * 0.82,
        radius: Math.max(5, 9 * scale),
      };
      paddlesRef.current = [
        { x: 0, y: height / 2 - paddleLength / 2, width: paddleThickness, height: paddleLength, isVertical: true, glow: 0 },
        { x: width - paddleThickness, y: height / 2 - paddleLength / 2, width: paddleThickness, height: paddleLength, isVertical: true, glow: 0 },
        { x: width / 2 - paddleLength / 2, y: 0, width: paddleLength, height: paddleThickness, isVertical: false, glow: 0 },
        { x: width / 2 - paddleLength / 2, y: height - paddleThickness, width: paddleLength, height: paddleThickness, isVertical: false, glow: 0 },
      ];
    };

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      resetScene(rect.width, rect.height);
    };

    const spawnParticles = (x: number, y: number, count: number, color: string, sizeBase: number) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.2 + Math.random() * 3.0;
        particlesRef.current.push({
          x: x + sizeBase / 2,
          y: y + sizeBase / 2,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          maxLife: 0.5 + Math.random() * 0.5,
          size: Math.max(1, sizeBase * (0.18 + Math.random() * 0.22)),
          color,
        });
      }
    };

    const resolveToHuman = (width: number, height: number) => {
      const scale = Math.min(width / 780, height / 560);
      const targetPixels = createTextPixels(FINAL_LINES, width, height, scale);
      const current = pixelsRef.current;
      const maxLength = Math.max(current.length, targetPixels.length);
      const centerX = width / 2;
      const centerY = height / 2;

      pixelsRef.current = Array.from({ length: maxLength }, (_, index) => {
        const source = current[index % current.length] ?? targetPixels[index]!;
        const target = targetPixels[index % targetPixels.length]!;
        const angle = Math.random() * Math.PI * 2;
        const speed = 4 + Math.random() * 7;

        return {
          x: source.x,
          y: source.y,
          size: source.size,
          hit: false,
          target: { x: target.x, y: target.y, size: target.size },
          state: "breaking",
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          rotation: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.25,
          opacity: 1,
        };
      });

      // Big burst from the center of the old word
      spawnParticles(centerX, centerY - height * 0.08, 24, "rgba(255, 255, 255, 0.9)", scale * 5);
      spawnParticles(centerX, centerY - height * 0.08, 16, "rgba(249, 115, 22, 0.9)", scale * 5);
      shakeRef.current = 8;
      resolvedRef.current = true;
      resolvedAtRef.current = performance.now();
    };

    const update = () => {
      const rect = canvas.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;
      const ball = ballRef.current;

      if (!resolvedRef.current) {
        ball.x += ball.dx;
        ball.y += ball.dy;

        if (ball.y - ball.radius < 0 || ball.y + ball.radius > height) ball.dy *= -1;
        if (ball.x - ball.radius < 0 || ball.x + ball.radius > width) ball.dx *= -1;

        paddlesRef.current.forEach((paddle) => {
          if (paddle.isVertical) {
            const nextY = Math.max(0, Math.min(height - paddle.height, ball.y - paddle.height / 2));
            paddle.y += (nextY - paddle.y) * 0.12;

            if (ball.x - ball.radius < paddle.x + paddle.width && ball.x + ball.radius > paddle.x && ball.y > paddle.y && ball.y < paddle.y + paddle.height) {
              ball.dx *= -1;
              paddle.glow = 1;
            }
          } else {
            const nextX = Math.max(0, Math.min(width - paddle.width, ball.x - paddle.width / 2));
            paddle.x += (nextX - paddle.x) * 0.12;

            if (ball.y - ball.radius < paddle.y + paddle.height && ball.y + ball.radius > paddle.y && ball.x > paddle.x && ball.x < paddle.x + paddle.width) {
              ball.dy *= -1;
              paddle.glow = 1;
            }
          }
        });

        let hitCount = 0;
        pixelsRef.current.forEach((pixel) => {
          if (pixel.hit) {
            hitCount += 1;
            return;
          }

          const hit = ball.x + ball.radius > pixel.x && ball.x - ball.radius < pixel.x + pixel.size && ball.y + ball.radius > pixel.y && ball.y - ball.radius < pixel.y + pixel.size;
          if (!hit) return;

          pixel.hit = true;
          hitCount += 1;
          shakeRef.current = Math.min(shakeRef.current + 2, 5);
          spawnParticles(pixel.x + pixel.size / 2, pixel.y + pixel.size / 2, 3, "rgba(255, 255, 255, 0.85)", pixel.size);

          const centerX = pixel.x + pixel.size / 2;
          const centerY = pixel.y + pixel.size / 2;
          if (Math.abs(ball.x - centerX) > Math.abs(ball.y - centerY)) {
            ball.dx *= -1;
          } else {
            ball.dy *= -1;
          }
        });

        const elapsed = performance.now() - startedAtRef.current;
        if (hitCount > pixelsRef.current.length * 0.42 || elapsed > 4200) {
          resolveToHuman(width, height);
        }
      } else {
        const morphAge = performance.now() - resolvedAtRef.current;
        const assembleStart = 380;

        pixelsRef.current.forEach((pixel) => {
          if (!pixel.target) return;

          if (morphAge < assembleStart && pixel.state === "breaking") {
            // Explode outward with drag
            pixel.x += (pixel.vx ?? 0);
            pixel.y += (pixel.vy ?? 0);
            pixel.vx = (pixel.vx ?? 0) * 0.94;
            pixel.vy = (pixel.vy ?? 0) * 0.94;
            pixel.rotation = (pixel.rotation ?? 0) + (pixel.vr ?? 0);
          } else {
            // Spring into final form
            if (pixel.state === "breaking") {
              pixel.state = "assembling";
            }
            const dx = pixel.target.x - pixel.x;
            const dy = pixel.target.y - pixel.y;
            const ds = pixel.target.size - pixel.size;
            pixel.x += dx * 0.14;
            pixel.y += dy * 0.14;
            pixel.size += ds * 0.14;
            pixel.rotation = (pixel.rotation ?? 0) * 0.82;

            // Snap into place once close
            if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) {
              pixel.x = pixel.target.x;
              pixel.y = pixel.target.y;
              pixel.size = pixel.target.size;
              pixel.rotation = 0;
            }
          }
        });

        if (!prefersReducedMotion && morphAge > 4600) {
          resetScene(width, height);
        }
      }

      // Update particles
      particlesRef.current = particlesRef.current.filter((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.08; // gravity
        p.life -= 0.02;
        return p.life > 0;
      });

      // Decay paddle glow
      paddlesRef.current.forEach((paddle) => {
        paddle.glow *= 0.9;
      });

      // Decay screen shake
      shakeRef.current *= 0.88;
    };

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;
      const now = performance.now();
      const resolved = resolvedRef.current;
      const resolvedAge = now - resolvedAtRef.current;

      ctx.save();

      // Screen shake
      if (shakeRef.current > 0.2) {
        const s = shakeRef.current;
        ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
      }

      ctx.clearRect(0, 0, width, height);

      // CRT phosphor base + gentle brightness flicker
      const flicker = 0.9 + Math.sin(now * 0.02) * 0.02 + Math.random() * 0.015;
      ctx.fillStyle = "rgba(4, 3, 2, 0.96)";
      ctx.fillRect(0, 0, width, height);
      ctx.globalAlpha = flicker;


      // Radial glow behind text
      const glowIntensity = resolved ? 0.34 : 0.22;
      const gradient = ctx.createRadialGradient(width * 0.55, height * 0.42, 0, width * 0.55, height * 0.42, width * 0.72);
      gradient.addColorStop(0, `rgba(249, 115, 22, ${glowIntensity})`);
      gradient.addColorStop(0.56, "rgba(255, 255, 255, 0.04)");
      gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      // Pixels
      pixelsRef.current.forEach((pixel) => {
        const alpha = pixel.hit && !resolved ? 0.12 : (pixel.opacity ?? 1);
        ctx.save();
        ctx.translate(pixel.x + pixel.size / 2, pixel.y + pixel.size / 2);
        if (pixel.rotation) ctx.rotate(pixel.rotation);
        ctx.fillStyle = resolved ? `rgba(249, 115, 22, ${alpha})` : `rgba(255, 255, 255, ${alpha})`;
        ctx.fillRect(-pixel.size / 2, -pixel.size / 2, pixel.size * 0.86, pixel.size * 0.86);
        ctx.restore();
      });

      // Ball and paddles during gameplay
      if (!resolved) {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(ballRef.current.x, ballRef.current.y, ballRef.current.radius, 0, Math.PI * 2);
        ctx.fill();

        paddlesRef.current.forEach((paddle) => {
          ctx.save();
          ctx.shadowBlur = paddle.glow * 24;
          ctx.shadowColor = "rgba(249, 115, 22, 0.9)";
          ctx.fillStyle = "rgba(255, 255, 255, 0.95)";
          ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);
          ctx.restore();
        });
      }

      // Particles
      particlesRef.current.forEach((p) => {
        const lifeRatio = Math.max(0, p.life / p.maxLife);
        ctx.globalAlpha = lifeRatio;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      });
      ctx.globalAlpha = 1;


      // Bottom caption with crossfade
      const captionProgress = resolved ? Math.min(1, resolvedAge / 900) : 0;
      const oldOpacity = 1 - captionProgress;
      const newOpacity = captionProgress;

      ctx.font = "600 11px 'Pixelify Sans', system-ui, sans-serif";
      ctx.textAlign = "center";

      if (oldOpacity > 0) {
        ctx.fillStyle = `rgba(255, 255, 255, ${0.52 * oldOpacity})`;
        ctx.fillText("break the prompt layer", width / 2, height - 24);
      }
      if (newOpacity > 0) {
        ctx.fillStyle = `rgba(249, 115, 22, ${0.85 * newOpacity})`;
        ctx.fillText("verified human judgment online", width / 2, height - 24);
      }

      // ---- CRT overlays ----
      ctx.globalAlpha = 1;

      // Rolling refresh bar
      const rollY = ((now * 0.06) % (height + 160)) - 80;
      const roll = ctx.createLinearGradient(0, rollY, 0, rollY + 80);
      roll.addColorStop(0, "rgba(255,255,255,0)");
      roll.addColorStop(0.5, "rgba(255,255,255,0.05)");
      roll.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = roll;
      ctx.fillRect(0, rollY, width, 80);

      // Vignette / tube curvature falloff
      ctx.globalAlpha = 1;
      const vig = ctx.createRadialGradient(
        width / 2,
        height / 2,
        Math.min(width, height) * 0.25,
        width / 2,
        height / 2,
        Math.max(width, height) * 0.75
      );
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(0.7, "rgba(0,0,0,0.35)");
      vig.addColorStop(1, "rgba(0,0,0,0.85)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, width, height);

      // Glass highlight sweep across the tube
      const glass = ctx.createLinearGradient(0, 0, width * 0.7, height);
      glass.addColorStop(0, "rgba(255,255,255,0.05)");
      glass.addColorStop(0.35, "rgba(255,255,255,0.01)");
      glass.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = glass;
      ctx.fillRect(0, 0, width, height);


      ctx.restore();
    };

    const loop = () => {
      update();
      draw();
      animationRef.current = requestAnimationFrame(loop);
    };

    const observer = new ResizeObserver(resizeCanvas);
    observer.observe(canvas);
    resizeCanvas();
    loop();

    return () => {
      observer.disconnect();
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden rounded-[14px] bg-black p-[6px]">
      {/* CRT tube */}
      <div
        className="relative h-full w-full overflow-hidden"
        style={{
          borderRadius: "18px / 26px",
          boxShadow:
            "inset 0 0 40px rgba(0,0,0,0.9), inset 0 0 8px rgba(255,255,255,0.06), 0 0 0 1px rgba(255,255,255,0.06)",
        }}
      >
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full"
          aria-label="Animated breakout game where Prompting Is All You Need transforms into Human Is All You Need."
        />
        {/* glass reflection */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(120% 80% at 20% -10%, rgba(255,255,255,0.10), rgba(255,255,255,0) 55%)",
          }}
        />
      </div>
    </div>
  );

}

export default HumanBreakoutHero;
