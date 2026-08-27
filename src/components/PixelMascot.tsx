import React, { useMemo } from "react";
import { useTheme } from "@/contexts/ThemeContext";

export type Mood = "idle" | "running" | "bored" | "building" | "waving" | "happy" | "confused" | "thinking" | "working";
type Size = "sm" | "md" | "lg" | "xl";
type Speed = "slow" | "normal" | "fast";

interface PixelMascotProps {
  size?: Size;
  mood?: Mood;
  speed?: Speed;
  className?: string;
}

const sizeMap: Record<Size, number> = { sm: 2, md: 3, lg: 4, xl: 6 };
const speedMap: Record<Speed, number> = { slow: 1.5, normal: 1, fast: 0.6 };

interface MascotColors { main: string; eye: string; accent: string; mouth: string; glow?: string }

const lightColors: MascotColors = { main: "#F97316", eye: "#111111", accent: "#FB923C", mouth: "#EA580C" };

const themeColors: Record<string, MascotColors> = {
  light:    lightColors,
  dark:     { main: "#F97316", eye: "#111111", accent: "#FB923C", mouth: "#EA580C" },
  retro:    { main: "#39FF14", eye: "#FF00FF", accent: "#7FFF00", mouth: "#00FF00", glow: "0 0 8px rgba(57,255,20,0.6)" },
  terminal: { main: "#00FF00", eye: "#003300", accent: "#00CC00", mouth: "#00AA00", glow: "0 0 6px rgba(0,255,0,0.4)" },
  calm:     { main: "#5B8A72", eye: "#3D4F3D", accent: "#7BAA92", mouth: "#4A7A62" },
};

// 14x18 pixel grid. 0=empty, 1=main, 2=eye, 3=accent, 4=mouth, 5=face(same as main for blink)
type Grid = number[][];

const baseFrame: Grid = [
  //0 1 2 3 4 5 6 7 8 9 A B C D
  [0,0,0,0,0,0,1,0,0,0,0,0,0,0], // 0  antenna ball
  [0,0,0,0,0,0,1,0,0,0,0,0,0,0], // 1  antenna stick
  [0,0,0,0,0,0,1,0,0,0,0,0,0,0], // 2  antenna stick
  [0,0,0,0,1,1,1,1,1,1,0,0,0,0], // 3  head top
  [0,0,0,1,1,1,1,1,1,1,1,0,0,0], // 4  head
  [0,0,0,1,2,2,1,1,2,2,1,0,0,0], // 5  eyes
  [0,0,0,1,1,1,1,1,1,1,1,0,0,0], // 6  below eyes
  [0,0,0,0,1,4,4,4,4,1,0,0,0,0], // 7  mouth
  [0,0,0,0,0,1,1,1,1,0,0,0,0,0], // 8  neck
  [0,0,0,1,1,1,1,1,1,1,1,0,0,0], // 9  body top
  [0,0,1,1,1,3,1,1,3,1,1,1,0,0], // 10 body detail
  [0,0,1,1,1,1,1,1,1,1,1,1,0,0], // 11 body
  [0,0,0,1,1,1,1,1,1,1,1,0,0,0], // 12 body bottom
  [0,0,0,0,1,1,1,1,1,1,0,0,0,0], // 13 waist
  [0,0,0,1,1,0,0,0,0,1,1,0,0,0], // 14 legs
  [0,0,0,1,1,0,0,0,0,1,1,0,0,0], // 15 legs
  [0,0,1,1,1,0,0,0,0,1,1,1,0,0], // 16 feet
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0], // 17 empty
];

function cloneGrid(g: Grid): Grid { return g.map(r => [...r]); }

function gridToShadows(grid: Grid, px: number, colors: MascotColors): string {
  const parts: string[] = [];
  const colorMap: Record<number, string> = { 1: colors.main, 2: colors.eye, 3: colors.accent, 4: colors.mouth };
  grid.forEach((row, y) => {
    row.forEach((v, x) => {
      if (v > 0) parts.push(`${x * px}px ${y * px}px 0 0 ${colorMap[v] || colors.main}`);
    });
  });
  return parts.join(",");
}

// Frame generators
function makeBlinkFrame(): Grid {
  const g = cloneGrid(baseFrame);
  // eyes become face color (1)
  g[5] = [0,0,0,1,1,1,1,1,1,1,1,0,0,0];
  return g;
}

function makeLookRightFrame(): Grid {
  const g = cloneGrid(baseFrame);
  g[5] = [0,0,0,1,1,2,2,1,1,2,2,0,0,0];
  return g;
}

function makeShiftLeftFrame(): Grid {
  const g = cloneGrid(baseFrame);
  // shift body rows 1px left (just torso area)
  for (let y = 9; y <= 13; y++) {
    g[y] = [0, ...baseFrame[y]!.slice(0, 13)];
  }
  return g;
}

// Running frames
function makeRunFrame1(): Grid {
  const g = cloneGrid(baseFrame);
  // left arm out, right arm back
  g[10]![1] = 1; g[11]![1] = 1;
  // legs: left forward, right back
  g[14] = [0,0,0,0,1,1,0,0,0,0,1,1,0,0];
  g[15] = [0,0,0,0,1,1,0,0,0,1,1,0,0,0];
  g[16] = [0,0,0,1,1,1,0,0,1,1,1,0,0,0];
  return g;
}

function makeRunFrame2(): Grid {
  const g = cloneGrid(baseFrame);
  // right arm out, left arm back
  g[10]![12] = 1; g[11]![12] = 1;
  // legs: right forward, left back
  g[14] = [0,0,0,1,1,0,0,0,0,1,1,0,0,0];
  g[15] = [0,0,0,0,1,1,0,0,0,0,1,1,0,0];
  g[16] = [0,0,0,0,1,1,0,0,0,0,1,1,1,0];
  return g;
}

// Bored: tap foot
function makeBoredTapFrame(): Grid {
  const g = cloneGrid(baseFrame);
  g[16] = [0,0,1,1,0,0,0,0,0,1,1,1,0,0]; // left foot up
  return g;
}

function makeBoredYawnFrame(): Grid {
  const g = cloneGrid(baseFrame);
  g[7] = [0,0,0,0,4,4,4,4,4,4,0,0,0,0]; // wider mouth
  return g;
}

// Building: arms hammering
function makeBuildUpFrame(): Grid {
  const g = cloneGrid(baseFrame);
  g[8]![1] = 1; g[7]![1] = 1; // left arm up
  g[8]![12] = 1; g[7]![12] = 1; // right arm up
  // sparks
  g[6]![0] = 3; g[6]![13] = 3;
  return g;
}

function makeBuildDownFrame(): Grid {
  const g = cloneGrid(baseFrame);
  g[11]![1] = 1; g[12]![1] = 1; // left arm down
  g[11]![12] = 1; g[12]![12] = 1; // right arm down
  return g;
}

// Waving
function makeWaveUpFrame(): Grid {
  const g = cloneGrid(baseFrame);
  g[7]![12] = 1; g[6]![12] = 1; g[5]![12] = 1; // right arm up
  g[10]![1] = 1; g[11]![1] = 1; // left arm normal
  return g;
}

function makeWaveDownFrame(): Grid {
  const g = cloneGrid(baseFrame);
  g[8]![12] = 1; g[7]![12] = 1; g[7]![13] = 1; // right arm mid
  g[10]![1] = 1; g[11]![1] = 1;
  return g;
}

// Happy: arms up celebration
function makeHappyFrame(): Grid {
  const g = cloneGrid(baseFrame);
  g[7]![1] = 1; g[6]![1] = 1; g[5]![1] = 1; // left arm up
  g[7]![12] = 1; g[6]![12] = 1; g[5]![12] = 1; // right arm up
  return g;
}

// Generate keyframes CSS
function buildKeyframes(name: string, frames: { pct: string; shadows: string }[]): string {
  const inner = frames.map(f => `${f.pct} { box-shadow: ${f.shadows}; }`).join("\n");
  return `@keyframes ${name} {\n${inner}\n}`;
}

export default function PixelMascot({ size = "md", mood = "idle", speed = "normal", className = "" }: PixelMascotProps) {
  const { theme } = useTheme();
  const px = sizeMap[size];
  const colors = themeColors[theme] ?? lightColors;
  const spd = speedMap[speed];

  const effectiveMood = mood === "confused" ? "bored" : mood;
  const { keyframeName, keyframeCSS, duration, bounce } = useMemo(() => {
    const s = (px: number, g: Grid) => gridToShadows(g, px, colors);
    const base = s(px, baseFrame);
    const blink = s(px, makeBlinkFrame());
    const lookR = s(px, makeLookRightFrame());
    const shiftL = s(px, makeShiftLeftFrame());

    let name: string, css: string, dur: number, bounce = "";

    switch (effectiveMood) {
      case "idle":
        name = "pixel-idle";
        dur = 4 * spd;
        css = buildKeyframes(name, [
          { pct: "0%, 18%, 28%, 58%, 68%, 85%, 100%", shadows: base },
          { pct: "20%, 26%", shadows: blink },
          { pct: "40%, 55%", shadows: shiftL },
          { pct: "70%, 83%", shadows: lookR },
        ]);
        break;
      case "running": {
        name = "pixel-run";
        dur = 0.5 * spd;
        const r1 = s(px, makeRunFrame1());
        const r2 = s(px, makeRunFrame2());
        css = buildKeyframes(name, [
          { pct: "0%, 100%", shadows: r1 },
          { pct: "50%", shadows: r2 },
        ]);
        bounce = `pixel-bounce-${px} ${dur}s steps(2) infinite`;
        break;
      }
      case "bored": {
        name = "pixel-bored";
        dur = 6 * spd;
        const tap = s(px, makeBoredTapFrame());
        const yawn = s(px, makeBoredYawnFrame());
        css = buildKeyframes(name, [
          { pct: "0%, 15%, 25%, 45%, 55%, 75%, 85%, 100%", shadows: base },
          { pct: "10%, 20%, 40%, 50%, 70%, 80%", shadows: tap },
          { pct: "30%, 35%", shadows: blink },
          { pct: "60%, 70%", shadows: yawn },
          { pct: "90%, 95%", shadows: lookR },
        ]);
        bounce = `pixel-sigh-${px} ${dur}s ease-in-out infinite`;
        break;
      }
      case "building": {
        name = "pixel-build";
        dur = 0.4 * spd;
        const up = s(px, makeBuildUpFrame());
        const down = s(px, makeBuildDownFrame());
        css = buildKeyframes(name, [
          { pct: "0%, 100%", shadows: up },
          { pct: "50%", shadows: down },
        ]);
        break;
      }
      case "waving": {
        name = "pixel-wave";
        dur = 1 * spd;
        const wu = s(px, makeWaveUpFrame());
        const wd = s(px, makeWaveDownFrame());
        css = buildKeyframes(name, [
          { pct: "0%, 100%", shadows: wu },
          { pct: "50%", shadows: wd },
        ]);
        bounce = `pixel-lean-${px} ${dur}s ease-in-out infinite`;
        break;
      }
      case "happy": {
        name = "pixel-happy";
        dur = 0.8 * spd;
        const h = s(px, makeHappyFrame());
        css = buildKeyframes(name, [
          { pct: "0%, 100%", shadows: h },
          { pct: "30%, 70%", shadows: base },
        ]);
        bounce = `pixel-jump-${px} ${dur}s ease-in-out infinite`;
        break;
      }
      default:
        name = "pixel-idle";
        dur = 4;
        css = buildKeyframes(name, [{ pct: "0%, 100%", shadows: base }]);
    }

    // Namespace keyframes per size/theme so two mascots on the same page
    // never overwrite each other's animation (which made one snap to the
    // other's pixel size).
    const uid = `${name}-${px}`;
    css = css.replace(`@keyframes ${name} `, `@keyframes ${uid} `);
    return { keyframeName: uid, keyframeCSS: css, duration: dur, bounce };
  }, [effectiveMood, px, colors, spd]);

  const totalW = 14 * px;
  const totalH = 18 * px;

  const extraKeyframes = `
@keyframes pixel-bounce-${px} {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-${px}px); }
}
@keyframes pixel-jump-${px} {
  0%, 100% { transform: translateY(0); }
  40%, 60% { transform: translateY(-${px * 4}px); }
}
@keyframes pixel-lean-${px} {
  0%, 100% { transform: translateX(0); }
  50% { transform: translateX(${px}px); }
}
@keyframes pixel-sigh-${px} {
  0%, 85%, 100% { transform: translateY(0); }
  90%, 95% { transform: translateY(${px}px); }
}
`;

  return (
    <div
      className={`relative inline-block ${className}`}
      style={{
        width: totalW,
        height: totalH,
        filter: colors.glow ? `drop-shadow(${colors.glow})` : undefined,
        animation: bounce || undefined,
      }}
      aria-label={`Summon mascot - ${mood}`}
    >
      <style dangerouslySetInnerHTML={{ __html: `${keyframeCSS}${extraKeyframes}` }} />
      <div
        style={{
          width: px,
          height: px,
          position: "absolute",
          top: 0,
          left: 0,
          animation: `${keyframeName} ${duration}s steps(1) infinite`,
        }}
      />
    </div>
  );
}
