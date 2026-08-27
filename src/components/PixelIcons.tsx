import React from "react";

/**
 * CSS box-shadow pixel art icons for the SUMMON platform.
 * Each icon is an 8x8 grid where 1 CSS pixel = 2px real pixels.
 * Uses the accent color (#F97316) and currentColor for theme awareness.
 */

const px = 2; // pixel scale

function PixelIcon({
  shadows,
  size = 16,
  className = "",
  style = {},
  white = false,
  muted = false,
}: {
  shadows: string;
  size?: number;
  className?: string;
  style?: React.CSSProperties;
  white?: boolean;
  muted?: boolean;
}) {
  const scale = size / 16;
  return (
    <span
      className={`inline-block shrink-0 ${className}`}
      style={{
        width: size,
        height: size,
        position: "relative",
        ...style,
      }}
    >
      <span
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: px,
          height: px,
          boxShadow: white ? shadows.replace(/#F97316/g, "#FFFFFF").replace(/currentColor/g, "#FFFFFF") : muted ? shadows.replace(/#F97316/g, "currentColor") : shadows,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
        }}
      />
    </span>
  );
}

// Helper: build box-shadow string from a grid of 0/1/2 values
// 0 = empty, 1 = accent (#F97316), 2 = currentColor
function grid(rows: number[][], color1 = "#F97316", color2 = "currentColor"): string {
  const parts: string[] = [];
  rows.forEach((row, y) => {
    row.forEach((val, x) => {
      if (val === 0) return;
      const c = val === 1 ? color1 : color2;
      parts.push(`${x * px}px ${y * px}px 0 0 ${c}`);
    });
  });
  return parts.join(",");
}

// ⚡ Lightning bolt
export function PixelLightning({ size = 16, className = "", white = false }: { size?: number; className?: string; white?: boolean }) {
  return (
    <PixelIcon
      size={size}
      className={className}
      white={white}
      shadows={grid([
        [0,0,0,1,1,0,0,0],
        [0,0,1,1,0,0,0,0],
        [0,1,1,1,1,1,0,0],
        [0,0,0,1,1,0,0,0],
        [0,0,1,1,0,0,0,0],
        [0,1,1,0,0,0,0,0],
        [1,1,0,0,0,0,0,0],
        [1,0,0,0,0,0,0,0],
      ])}
    />
  );
}

// 🤖 Robot
export function PixelRobot({ size = 16, className = "", white = false }: { size?: number; className?: string; white?: boolean }) {
  return (
    <PixelIcon
      size={size}
      className={className}
      white={white}
      shadows={grid([
        [0,0,1,1,1,1,0,0],
        [0,1,1,1,1,1,1,0],
        [0,1,2,1,1,2,1,0],
        [0,1,1,1,1,1,1,0],
        [0,0,1,0,0,1,0,0],
        [0,1,1,1,1,1,1,0],
        [0,1,0,1,1,0,1,0],
        [0,1,0,0,0,0,1,0],
      ])}
    />
  );
}

// 🏪 Store/Marketplace
export function PixelStore({ size = 16, className = "", white = false }: { size?: number; className?: string; white?: boolean }) {
  return (
    <PixelIcon
      size={size}
      className={className}
      white={white}
      shadows={grid([
        [0,1,1,1,1,1,1,0],
        [1,1,1,1,1,1,1,1],
        [1,0,1,0,0,1,0,1],
        [0,0,0,0,0,0,0,0],
        [1,1,1,1,1,1,1,1],
        [1,0,0,1,1,0,0,1],
        [1,0,0,1,1,0,0,1],
        [1,1,1,1,1,1,1,1],
      ])}
    />
  );
}

// 🧭 Compass
export function PixelCompass({ size = 16, className = "", white = false, muted = false }: { size?: number; className?: string; white?: boolean; muted?: boolean }) {
  return (
    <PixelIcon
      size={size}
      className={className}
      white={white}
      muted={muted}
      shadows={grid([
        [0,0,1,1,1,1,0,0],
        [0,1,0,0,0,0,1,0],
        [1,0,0,1,0,0,0,1],
        [1,0,0,1,1,0,0,1],
        [1,0,0,1,1,0,0,1],
        [1,0,0,0,1,0,0,1],
        [0,1,0,0,0,0,1,0],
        [0,0,1,1,1,1,0,0],
      ])}
    />
  );
}

// 💬 Chat bubble
export function PixelChat({ size = 16, className = "", white = false }: { size?: number; className?: string; white?: boolean }) {
  return (
    <PixelIcon
      size={size}
      className={className}
      white={white}
      shadows={grid([
        [0,1,1,1,1,1,1,0],
        [1,1,1,1,1,1,1,1],
        [1,1,0,1,1,0,1,1],
        [1,1,1,1,1,1,1,1],
        [1,1,1,1,1,1,1,1],
        [0,1,1,1,1,1,1,0],
        [0,0,1,1,0,0,0,0],
        [0,1,1,0,0,0,0,0],
      ])}
    />
  );
}

// 📝 Notepad/code
export function PixelNote({ size = 16, className = "", white = false }: { size?: number; className?: string; white?: boolean }) {
  return (
    <PixelIcon
      size={size}
      className={className}
      white={white}
      shadows={grid([
        [0,1,1,1,1,1,1,0],
        [0,1,0,0,0,0,1,0],
        [0,1,1,1,1,0,1,0],
        [0,1,0,0,0,0,1,0],
        [0,1,1,1,0,0,1,0],
        [0,1,0,0,0,0,1,0],
        [0,1,1,1,1,0,1,0],
        [0,1,1,1,1,1,1,0],
      ])}
    />
  );
}

// 📋 Clipboard / Build Plan
export function PixelClipboard({ size = 16, className = "", white = false }: { size?: number; className?: string; white?: boolean }) {
  return (
    <PixelIcon
      size={size}
      className={className}
      white={white}
      shadows={grid([
        [0,0,1,1,1,1,0,0],
        [0,1,1,1,1,1,1,0],
        [0,1,0,0,0,0,1,0],
        [0,1,1,1,1,0,1,0],
        [0,1,0,0,0,0,1,0],
        [0,1,1,1,0,0,1,0],
        [0,1,0,0,0,0,1,0],
        [0,1,1,1,1,1,1,0],
      ])}
    />
  );
}

// 🎉 Party/celebration
export function PixelParty({ size = 16, className = "", white = false }: { size?: number; className?: string; white?: boolean }) {
  return (
    <PixelIcon
      size={size}
      className={className}
      white={white}
      shadows={grid([
        [1,0,0,0,0,0,0,1],
        [0,0,1,0,0,1,0,0],
        [0,0,0,0,0,0,0,0],
        [0,0,0,1,1,0,0,0],
        [0,0,1,1,1,0,0,0],
        [0,0,1,1,0,0,0,0],
        [0,1,1,0,0,0,0,0],
        [1,1,0,0,0,0,0,0],
      ])}
    />
  );
}

// ✅ Checkmark
export function PixelCheck({ size = 16, className = "", white = false }: { size?: number; className?: string; white?: boolean }) {
  return (
    <PixelIcon
      size={size}
      className={className}
      white={white}
      shadows={grid([
        [0,0,0,0,0,0,0,0],
        [0,0,0,0,0,0,0,1],
        [0,0,0,0,0,0,1,1],
        [0,0,0,0,0,1,1,0],
        [1,0,0,0,1,1,0,0],
        [1,1,0,1,1,0,0,0],
        [0,1,1,1,0,0,0,0],
        [0,0,1,0,0,0,0,0],
      ], "#22c55e")}
    />
  );
}

// 🔨 Hammer/Build
export function PixelHammer({ size = 16, className = "", white = false }: { size?: number; className?: string; white?: boolean }) {
  return (
    <PixelIcon
      size={size}
      className={className}
      white={white}
      shadows={grid([
        [0,0,0,1,1,1,0,0],
        [0,0,0,1,1,1,0,0],
        [0,0,0,0,1,0,0,0],
        [0,0,0,1,0,0,0,0],
        [0,0,1,0,0,0,0,0],
        [0,1,0,0,0,0,0,0],
        [1,0,0,0,0,0,0,0],
        [0,0,0,0,0,0,0,0],
      ])}
    />
  );
}

// 🔑 Key/Login
export function PixelKey({ size = 16, className = "", white = false }: { size?: number; className?: string; white?: boolean }) {
  return (
    <PixelIcon
      size={size}
      className={className}
      white={white}
      shadows={grid([
        [0,0,1,1,1,0,0,0],
        [0,1,0,0,0,1,0,0],
        [0,1,0,0,0,1,0,0],
        [0,0,1,1,1,0,0,0],
        [0,0,0,1,0,0,0,0],
        [0,0,0,1,1,0,0,0],
        [0,0,0,1,0,0,0,0],
        [0,0,0,1,1,0,0,0],
      ])}
    />
  );
}

// 💾 Database
export function PixelDatabase({ size = 16, className = "", white = false }: { size?: number; className?: string; white?: boolean }) {
  return (
    <PixelIcon
      size={size}
      className={className}
      white={white}
      shadows={grid([
        [0,1,1,1,1,1,1,0],
        [1,1,1,1,1,1,1,1],
        [0,1,1,1,1,1,1,0],
        [0,1,0,0,0,0,1,0],
        [0,1,1,1,1,1,1,0],
        [0,1,0,0,0,0,1,0],
        [0,1,1,1,1,1,1,0],
        [1,1,1,1,1,1,1,1],
      ])}
    />
  );
}

// 💳 Credit Card/Payments
export function PixelCard({ size = 16, className = "", white = false }: { size?: number; className?: string; white?: boolean }) {
  return (
    <PixelIcon
      size={size}
      className={className}
      white={white}
      shadows={grid([
        [0,0,0,0,0,0,0,0],
        [1,1,1,1,1,1,1,1],
        [1,1,1,1,1,1,1,1],
        [1,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,1],
        [1,0,1,1,0,0,0,1],
        [1,0,0,0,0,1,1,1],
        [1,1,1,1,1,1,1,1],
      ])}
    />
  );
}

// 📊 Chart/Analytics
export function PixelChart({ size = 16, className = "", white = false }: { size?: number; className?: string; white?: boolean }) {
  return (
    <PixelIcon
      size={size}
      className={className}
      white={white}
      shadows={grid([
        [0,0,0,0,0,0,0,1],
        [0,0,0,0,0,0,0,1],
        [0,0,1,0,0,0,0,1],
        [0,0,1,0,0,1,0,1],
        [0,0,1,0,0,1,0,1],
        [1,0,1,0,0,1,0,1],
        [1,0,1,0,1,1,0,1],
        [1,1,1,1,1,1,1,1],
      ])}
    />
  );
}

// ✉️ Mail/Contact
export function PixelMail({ size = 16, className = "", white = false }: { size?: number; className?: string; white?: boolean }) {
  return (
    <PixelIcon
      size={size}
      className={className}
      white={white}
      shadows={grid([
        [0,0,0,0,0,0,0,0],
        [1,1,1,1,1,1,1,1],
        [1,1,0,0,0,0,1,1],
        [1,0,1,0,0,1,0,1],
        [1,0,0,1,1,0,0,1],
        [1,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,1],
        [1,1,1,1,1,1,1,1],
      ])}
    />
  );
}

// 🌙 Moon/Dark Mode
export function PixelMoon({ size = 16, className = "", white = false }: { size?: number; className?: string; white?: boolean }) {
  return (
    <PixelIcon
      size={size}
      className={className}
      white={white}
      shadows={grid([
        [0,0,0,1,1,1,0,0],
        [0,0,1,1,0,0,0,0],
        [0,1,1,0,0,0,0,0],
        [0,1,1,0,0,0,0,0],
        [0,1,1,0,0,0,0,0],
        [0,0,1,1,0,0,0,0],
        [0,0,0,1,1,1,0,0],
        [0,0,0,0,0,0,0,0],
      ])}
    />
  );
}

// 🖼️ Image/Gallery
export function PixelImage({ size = 16, className = "", white = false }: { size?: number; className?: string; white?: boolean }) {
  return (
    <PixelIcon
      size={size}
      className={className}
      white={white}
      shadows={grid([
        [1,1,1,1,1,1,1,1],
        [1,0,0,0,0,0,0,1],
        [1,0,1,0,0,0,0,1],
        [1,0,0,0,0,0,0,1],
        [1,0,0,0,0,1,0,1],
        [1,0,1,0,1,1,0,1],
        [1,1,1,1,1,1,0,1],
        [1,1,1,1,1,1,1,1],
      ])}
    />
  );
}

// 📱 Phone/Mobile (premium gold accent)
export function PixelPhone({ size = 16, className = "", white = false }: { size?: number; className?: string; white?: boolean }) {
  return (
    <PixelIcon
      size={size}
      className={className}
      white={white}
      shadows={grid([
        [0,0,1,1,1,1,0,0],
        [0,0,1,0,0,1,0,0],
        [0,0,1,0,0,1,0,0],
        [0,0,1,0,0,1,0,0],
        [0,0,1,0,0,1,0,0],
        [0,0,1,0,0,1,0,0],
        [0,0,1,2,2,1,0,0],
        [0,0,1,1,1,1,0,0],
      ], "#F59E0B", "#F59E0B")}
    />
  );
}

// ⭐ Star badge
export function PixelStar({ size = 16, className = "", white = false }: { size?: number; className?: string; white?: boolean }) {
  return (
    <PixelIcon
      size={size}
      className={className}
      white={white}
      shadows={grid([
        [0,0,0,1,0,0,0,0],
        [0,0,0,1,0,0,0,0],
        [0,1,1,1,1,1,0,0],
        [0,0,1,1,1,0,0,0],
        [0,1,1,0,1,1,0,0],
        [0,1,0,0,0,1,0,0],
        [0,0,0,0,0,0,0,0],
        [0,0,0,0,0,0,0,0],
      ], "#F59E0B")}
    />
  );
}

// ❤️ Heart
export function PixelHeart({ size = 16, className = "", white = false }: { size?: number; className?: string; white?: boolean }) {
  return (
    <PixelIcon
      size={size}
      className={className}
      white={white}
      shadows={grid([
        [0,1,1,0,0,1,1,0],
        [1,1,1,1,1,1,1,1],
        [1,1,1,1,1,1,1,1],
        [1,1,1,1,1,1,1,1],
        [0,1,1,1,1,1,1,0],
        [0,0,1,1,1,1,0,0],
        [0,0,0,1,1,0,0,0],
        [0,0,0,0,0,0,0,0],
      ], "#ef4444")}
    />
  );
}

// 🔄 Repeat/Re-Summon
export function PixelRepeat({ size = 16, className = "", white = false }: { size?: number; className?: string; white?: boolean }) {
  return (
    <PixelIcon
      size={size}
      className={className}
      white={white}
      shadows={grid([
        [0,0,0,1,1,0,0,0],
        [0,0,1,0,0,0,0,0],
        [0,1,0,0,0,0,1,0],
        [1,0,0,0,0,0,0,1],
        [1,0,0,0,0,0,0,1],
        [0,1,0,0,0,0,1,0],
        [0,0,0,0,0,1,0,0],
        [0,0,0,1,1,0,0,0],
      ])}
    />
  );
}

// 📅 Calendar
export function PixelCalendar({ size = 16, className = "", white = false }: { size?: number; className?: string; white?: boolean }) {
  return (
    <PixelIcon
      size={size}
      className={className}
      white={white}
      shadows={grid([
        [0,1,0,0,0,0,1,0],
        [1,1,1,1,1,1,1,1],
        [1,1,1,1,1,1,1,1],
        [1,0,0,0,0,0,0,1],
        [1,0,1,0,1,0,0,1],
        [1,0,0,0,0,0,0,1],
        [1,0,0,1,0,1,0,1],
        [1,1,1,1,1,1,1,1],
      ])}
    />
  );
}

// 👁 Eye/Preview
export function PixelShield({ size = 16, className = "", white = false }: { size?: number; className?: string; white?: boolean }) {
  return (
    <PixelIcon
      size={size}
      className={className}
      white={white}
      shadows={grid([
        [0,1,1,1,1,1,1,0],
        [1,1,1,1,1,1,1,1],
        [1,1,0,1,1,0,1,1],
        [1,1,1,1,1,1,1,1],
        [0,1,1,1,1,1,1,0],
        [0,0,1,1,1,1,0,0],
        [0,0,0,1,1,0,0,0],
        [0,0,0,0,0,0,0,0],
      ])}
    />
  );
}

export function PixelEye({ size = 16, className = "", white = false }: { size?: number; className?: string; white?: boolean }) {
  return (
    <PixelIcon
      size={size}
      className={className}
      white={white}
      shadows={grid([
        [0,0,0,0,0,0,0,0],
        [0,0,1,1,1,1,0,0],
        [0,1,0,0,0,0,1,0],
        [1,0,0,1,1,0,0,1],
        [1,0,0,1,1,0,0,1],
        [0,1,0,0,0,0,1,0],
        [0,0,1,1,1,1,0,0],
        [0,0,0,0,0,0,0,0],
      ])}
    />
  );
}
