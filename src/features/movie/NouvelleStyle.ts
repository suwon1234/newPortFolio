// =============================================
// NouvelleStyle.ts — inline style tokens & helpers
// =============================================
import React from "react";

/* ---------- Theme ---------- */
export const theme = {
  colors: {
    bg: "#0a0b10",
    text: "#f8fafc",
    muted: "#64748b",
    border: "rgba(255,255,255,0.08)",
    glass: "rgba(255,255,255,0.04)",
    neon: "#60a5fa",
    cyan: "#22d3ee",
    rose: "#fb7185",
    gold: "#facc15",
  },
  gradients: {
    neon: "linear-gradient(135deg, #60a5fa, #22d3ee)",
    rose: "linear-gradient(135deg, #fb7185, #f472b6)",
    glass: "linear-gradient(180deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02))",
  },
  shadows: {
    glow: "0 0 20px rgba(96,165,250,0.3)",
    card: "0 8px 32px rgba(0,0,0,0.3)",
    hero: "0 20px 60px rgba(0,0,0,0.4)",
  },
  animations: {
    spring: { type: "spring", stiffness: 400, damping: 25 } as const,
    smooth: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number] },
  },
} as const;
export type AppTheme = typeof theme;

/* ---------- Global reset & keyframes ---------- */
export const GlobalReset: React.FC = () =>
  React.createElement(
    "style",
    null,
    `
html, body, #root { width:100%; height:100%; margin:0; padding:0; overflow-x: clip; }
*, *::before, *::after { box-sizing: border-box; }
`
  );

export const GlobalKeyframes: React.FC = () =>
  React.createElement(
    "style",
    null,
    `
@keyframes nvScroll {
  0% { transform: translateX(0); }
  100% { transform: translateX(-33.33%); }
}
`
  );

/* ---------- Page ---------- */
export const styles = {
  pageContainer: {
    minHeight: "100dvh",
    width: "100%", // 100vw 금지 → 가로 스크롤 방지
    background: `
      radial-gradient(circle at 20% 30%, rgba(96,165,250,0.15) 0%, transparent 50%),
      radial-gradient(circle at 80% 70%, rgba(251,113,133,0.12) 0%, transparent 50%),
      ${theme.colors.bg}
    `,
    color: theme.colors.text,
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    overflowX: "clip",
    position: "relative",
  } as React.CSSProperties,

  footer: {
    textAlign: "center",
    padding: "40px 20px",
    color: theme.colors.muted,
    borderTop: `1px solid ${theme.colors.border}`,
  } as React.CSSProperties,
};

/* ---------- Curtains ---------- */
export type CurtainSide = "left" | "right";

export const baseCurtain: React.CSSProperties = {
  position: "fixed",
  top: 0,
  bottom: 0,
  width: "50vw",
  zIndex: 1000,
  willChange: "transform",
  transform: "translateZ(0)",
  backfaceVisibility: "hidden",
};

export const curtainStyle = (side: CurtainSide): React.CSSProperties => {
  const sidePos: React.CSSProperties = side === "left" ? { left: 0 } : { right: 0 };
  const background =
    side === "left"
      ? "linear-gradient(90deg, #1a1a1a, #0f0f0f)"
      : "linear-gradient(90deg, #0f0f0f, #1a1a1a)";
  const boxShadow =
    side === "left" ? "inset -20px 0 40px rgba(0,0,0,0.8)" : "inset 20px 0 40px rgba(0,0,0,0.8)";

  return { ...baseCurtain, ...sidePos, background, boxShadow };
};

/* ---------- Navigation ---------- */
export const nav = {
  wrap: {
    position: "sticky",
    top: 0,
    zIndex: 100,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "16px 24px",
    background: "rgba(10,11,16,0.8)",
    backdropFilter: "blur(20px) saturate(120%)",
    borderBottom: `1px solid ${theme.colors.border}`,
  } as React.CSSProperties,

  brand: {
    fontSize: "24px",
    fontWeight: 900,
    letterSpacing: "0.02em",
  } as React.CSSProperties,

  brandText: {
    background: theme.gradients.neon,
    backgroundClip: "text",
    WebkitBackgroundClip: "text",
    color: "transparent",
  } as React.CSSProperties,

  pill: {
    fontSize: "12px",
    fontWeight: 800,
    letterSpacing: "0.1em",
    padding: "8px 16px",
    borderRadius: 20,
    background: theme.gradients.rose,
    color: "#0a0a0a",
    cursor: "pointer",
  } as React.CSSProperties,
};

/* ---------- Hero ---------- */
export const hero = {
  section: {
    maxWidth: "1200px",
    margin: "60px auto 40px", // 가운데 정렬
    padding: "40px",
    background: theme.gradients.glass,
    border: `1px solid ${theme.colors.border}`,
    borderRadius: 24,
    backdropFilter: "blur(20px) saturate(120%)",
    boxShadow: theme.shadows.hero,
    position: "relative",
    overflow: "hidden",
  } as React.CSSProperties,

  scanBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    background: theme.gradients.neon,
    opacity: 0.8,
  } as React.CSSProperties,

  badge: {
    display: "inline-block",
    fontSize: 12,
    fontWeight: 900,
    letterSpacing: "0.15em",
    padding: "10px 18px",
    borderRadius: 20,
    background: theme.gradients.neon,
    color: "#0a0a0a",
    marginBottom: 20,
  } as React.CSSProperties,

  title: {
    fontSize: "clamp(42px, 8vw, 88px)",
    fontWeight: 900,
    lineHeight: 1.1,
    margin: "0 0 16px 0",
    background: theme.gradients.neon,
    backgroundClip: "text",
    WebkitBackgroundClip: "text",
    color: "transparent",
    filter: `drop-shadow(0 0 30px ${theme.colors.cyan})`,
  } as React.CSSProperties,

  sub: {
    fontSize: 18,
    color: theme.colors.muted,
    fontWeight: 600,
    margin: "0 0 32px 0",
  } as React.CSSProperties,

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: 16,
    marginTop: 32,
  } as React.CSSProperties,

  card: {
    padding: 20,
    background: theme.colors.glass,
    border: `1px solid ${theme.colors.border}`,
    borderRadius: 16,
    cursor: "pointer",
  } as React.CSSProperties,

  cardTitle: {
    fontSize: 16,
    fontWeight: 800,
    margin: "0 0 8px 0",
    color: theme.colors.text,
  } as React.CSSProperties,

  cardDesc: {
    fontSize: 14,
    color: theme.colors.muted,
    margin: 0,
    fontWeight: 500,
  } as React.CSSProperties,
};

/* ---------- Film Ribbon ---------- */
export const ribbon = {
  wrap: {
    maxWidth: "1200px",
    margin: "40px auto",
    overflow: "hidden",
    border: `1px solid ${theme.colors.border}`,
    borderRadius: 16,
    background: theme.colors.glass,
    position: "relative",
  } as React.CSSProperties,

  track: {
    display: "flex",
    gap: 20,
    padding: 20,
    animation: "nvScroll 25s linear infinite",
    willChange: "transform",
  } as React.CSSProperties,
};

export const getFilmCardStyle = (filmTitle: string): React.CSSProperties => {
  const base: React.CSSProperties = {
    minWidth: 160,
    aspectRatio: "3/4",
    borderRadius: 12,
    display: "flex",
    alignItems: "end",
    justifyContent: "center",
    cursor: "pointer",
    boxShadow: theme.shadows.card,
    position: "relative",
    overflow: "hidden",
  };

  const variants: Record<string, React.CSSProperties> = {
    "네 멋대로 해라": {
      background: `
        linear-gradient(45deg, rgba(0,0,0,0.7), rgba(0,0,0,0.3)),
        linear-gradient(135deg, #1a1a1a 0%, #4a4a4a 50%, #2a2a2a 100%),
        repeating-linear-gradient(45deg, transparent, transparent 2px, rgba(255,255,255,0.1) 2px, rgba(255,255,255,0.1) 4px)
      `,
    },
    클레오: {
      background: `
        linear-gradient(180deg, rgba(251,113,133,0.8), rgba(251,113,133,0.3)),
        radial-gradient(circle at 30% 70%, #fb7185, #be185d)
      `,
    },
    "쥴과 짐": {
      background: `
        linear-gradient(45deg, rgba(96,165,250,0.8), rgba(96,165,250,0.3)),
        linear-gradient(135deg, #60a5fa 0%, #3b82f6 50%, #1d4ed8 100%)
      `,
    },
    알파빌: {
      background: `
        linear-gradient(180deg, rgba(34,211,238,0.8), rgba(6,182,212,0.4)),
        linear-gradient(45deg, #0891b2 0%, #0e7490 100%),
        repeating-linear-gradient(90deg, transparent, transparent 8px, rgba(255,255,255,0.05) 8px, rgba(255,255,255,0.05) 16px)
      `,
    },
    피에로: {
      background: `
        linear-gradient(135deg, rgba(239,68,68,0.8), rgba(185,28,28,0.4)),
        radial-gradient(ellipse at bottom, #dc2626, #7f1d1d)
      `,
    },
    주말: {
      background: `
        linear-gradient(45deg, rgba(250,204,21,0.8), rgba(217,119,6,0.4)),
        linear-gradient(135deg, #facc15 0%, #f59e0b 100%)
      `,
    },
    "밴드 어 파트": {
      background: `
        linear-gradient(180deg, rgba(168,85,247,0.8), rgba(124,58,237,0.4)),
        radial-gradient(circle at top left, #a855f7, #6b21a8)
      `,
    },
    컨템프트: {
      background: `
        linear-gradient(45deg, rgba(34,197,94,0.8), rgba(21,128,61,0.4)),
        linear-gradient(135deg, #22c55e 0%, #16a34a 100%)
      `,
    },
  };

  return { ...base, ...(variants[filmTitle] || variants["네 멋대로 해라"]) };
};

export const filmOverlay: React.CSSProperties = {
  position: "absolute",
  bottom: 0,
  left: 0,
  right: 0,
  padding: "12px 8px",
  background: "linear-gradient(transparent, rgba(0,0,0,0.9))",
  color: "white",
  fontSize: 12,
  fontWeight: 900,
  textAlign: "center",
  letterSpacing: "0.05em",
};

export const filmDot: React.CSSProperties = {
  position: "absolute",
  top: 8,
  right: 8,
  width: 6,
  height: 6,
  borderRadius: "50%",
  background: "rgba(255,255,255,0.6)",
  boxShadow: "0 0 10px rgba(255,255,255,0.8)",
};

/* ---------- Stats ---------- */
export const statsGrid = {
  wrap: {
    maxWidth: "1200px",
    margin: "40px auto",
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: 16,
  } as React.CSSProperties,

  card: {
    padding: 24,
    background: theme.colors.glass,
    border: `1px solid ${theme.colors.border}`,
    borderRadius: 16,
    textAlign: "center",
  } as React.CSSProperties,

  value: {
    fontSize: 32,
    fontWeight: 900,
    color: theme.colors.text,
    marginBottom: 8,
  } as React.CSSProperties,

  label: {
    fontSize: 12,
    color: theme.colors.muted,
    fontWeight: 700,
    letterSpacing: "0.05em",
  } as React.CSSProperties,

  bar: {
    height: 3,
    background: theme.gradients.neon,
    borderRadius: 2,
    marginTop: 12,
    opacity: 0.6,
  } as React.CSSProperties,
};

/* ---------- Reviews ---------- */
export const reviews = {
  wrap: {
    maxWidth: "1200px",
    margin: "40px auto",
  } as React.CSSProperties,

  head: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    marginBottom: 24,
    color: theme.colors.muted,
  } as React.CSSProperties,

  headDot: {
    width: 8,
    height: 8,
    borderRadius: "50%",
    background: theme.gradients.neon,
    boxShadow: theme.shadows.glow,
  } as React.CSSProperties,

  title: {
    fontSize: 14,
    fontWeight: 900,
    letterSpacing: "0.08em",
    margin: 0,
  } as React.CSSProperties,

  headLine: {
    flex: 1,
    height: 1,
    background: theme.colors.border,
  } as React.CSSProperties,

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
    gap: 20,
  } as React.CSSProperties,

  card: {
    padding: 24,
    background: theme.gradients.glass,
    border: `1px solid ${theme.colors.border}`,
    borderRadius: 16,
    cursor: "pointer",
  } as React.CSSProperties,

  cardHead: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
  } as React.CSSProperties,

  avatar: {
    width: 40,
    height: 40,
    borderRadius: 10,
    background: theme.gradients.rose,
    boxShadow: theme.shadows.card,
  } as React.CSSProperties,

  cardTitle: {
    fontSize: 16,
    fontWeight: 800,
    margin: "0 0 4px 0",
    color: theme.colors.text,
  } as React.CSSProperties,

  cardAuthor: {
    fontSize: 12,
    color: theme.colors.muted,
    margin: 0,
    fontWeight: 600,
  } as React.CSSProperties,

  cardBody: {
    fontSize: 14,
    lineHeight: 1.6,
    color: theme.colors.text,
    opacity: 0.9,
    margin: "0 0 12px 0",
  } as React.CSSProperties,

  stars: {
    color: theme.colors.gold,
    fontSize: 16,
    fontWeight: 800,
  } as React.CSSProperties,
};

/* ---------- CTA ---------- */
export const cta = {
  wrap: {
    textAlign: "center",
    margin: "60px auto 40px",
    maxWidth: "1200px",
  } as React.CSSProperties,

  row: {
    display: "flex",
    gap: 16,
    justifyContent: "center",
    flexWrap: "wrap",
  } as React.CSSProperties,

  primary: {
    padding: "16px 32px",
    fontSize: 16,
    fontWeight: 800,
    borderRadius: 12,
    border: "none",
    background: theme.colors.gold,
    color: "#0a0a0a",
    cursor: "pointer",
    boxShadow: `0 10px 30px ${theme.colors.gold}33`,
  } as React.CSSProperties,

  ghost: {
    padding: "16px 32px",
    fontSize: 16,
    fontWeight: 800,
    borderRadius: 12,
    border: `1px solid ${theme.colors.border}`,
    background: "transparent",
    color: theme.colors.text,
    cursor: "pointer",
  } as React.CSSProperties,
};

/* ---------- Modal (centered & scrollable) ---------- */
export const modal = {
  backdrop: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.8)",
    backdropFilter: "blur(8px)",
    zIndex: 2000,
  } as React.CSSProperties,
  listUl: { margin: "8px 0 0 18px", padding: 0, color: "#0b0b0b" } as React.CSSProperties,
  listLi: { color: "#0b0b0b", margin: "4px 0", lineHeight: 1.65, listStyle: "disc" } as React.CSSProperties,
  text:   { color: "#0b0b0b" } as React.CSSProperties,        // ← 일반 텍스트 강제 검정
  bold:   { color: "#0b0b0b", fontWeight: 800 } as React.CSSProperties, // ← <b>도 검정

  // 화면 정중앙 그리드 레이어 (마우스/터치 이벤트가 카드에만 가도록 pointerEvents 분리)
  centerLayer: {
    position: "fixed",
    inset: 0,
    display: "grid",
    placeItems: "center",
    zIndex: 2001,
    pointerEvents: "none",
    padding: "20px", // 모바일에서 가장자리 여백
  } as React.CSSProperties,

  card: {
    width: "min(960px, 94vw)",
    maxHeight: "min(88vh, 960px)", // 너무 길면 내부 스크롤
    background: "rgba(255,255,255,0.98)",
    borderRadius: 20,
    overflow: "hidden",
    pointerEvents: "auto",
    boxShadow: "0 30px 80px rgba(0,0,0,.35)",
    display: "grid",
    gridTemplateRows: "auto 1fr", // header 고정 + body 스크롤
  } as React.CSSProperties,

  head: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 24,
    borderBottom: "1px solid rgba(0,0,0,0.1)",
    background: "black",
  } as React.CSSProperties,

  headTitle: {
    margin: 0,
    fontSize: 20,
    fontWeight: 900,
    color: "white", // 확실한 검정
  } as React.CSSProperties,

  headBtn: {
    marginLeft: "auto",
    padding: "8px 12px",
    borderRadius: 8,
    border: "1px solid rgba(255,255,255,0.24)",
    background: "rgba(255,255,255,0.08)",
    color: "#fff",
    cursor: "pointer",
  } as React.CSSProperties,

  body: {
    padding: 24,
    color: "#0b0b0b",          // 모달 본문 기본 텍스트는 검정
    lineHeight: 1.65,
    overflowY: "auto",         // 내용이 길면 내부 스크롤
    WebkitOverflowScrolling: "touch",
  } as React.CSSProperties,
};
