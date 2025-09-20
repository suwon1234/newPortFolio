// src/features/showu/ShowU.tsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import styled, { keyframes } from "styled-components";
import { motion, AnimatePresence } from "framer-motion";

const SHOWU_THEMES = {
  neon:   { bg1: "#0b0b17", bg2: "#1a0033" },
  ocean:  { bg1: "#a9d6ff", bg2: "#c2dfff" },
  sunset: { bg1: "#ffb3a7", bg2: "#ffd59e" },
  forest: { bg1: "#0f2a22", bg2: "#1b4637" },
  default:{ bg1: "#FFD84D", bg2: "#f7c948" },
} as const;
type ShowuPreset = keyof typeof SHOWU_THEMES;

type Props = {
  active?: boolean;
  preset?: string;
};

/* ================== 모달 키프레임 ================== */
const fadeIn = keyframes`
  from { opacity: 0 }
  to   { opacity: 1 }
`;
const slideUp = keyframes`
  from { opacity: 0; transform: translate(-50%, 14px) }
  to   { opacity: 1; transform: translate(-50%, 0) }
`;

/* 공통 컬러 상수 */
const BLACK = "#0b0b0b";

const modal = {
  backdrop: {
    position: "fixed" as const,
    inset: 0,
    background: "rgba(0,0,0,0.5)",
    zIndex: 999,
  },
  centerLayer: {
    position: "fixed" as const,
    inset: 0,
    display: "grid",
    placeItems: "center",
    zIndex: 1000,
    padding: "24px",
  },
  card: {
    width: "min(1080px, 92vw)",
    maxHeight: "84vh",
    background: "#fff",
    borderRadius: 16,
    overflow: "hidden",
    boxShadow: "0 30px 80px rgba(0,0,0,0.35)",
    display: "grid",
    gridTemplateRows: "auto 1fr",
  },
  head: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "14px 18px",
    borderBottom: "1px solid rgba(0,0,0,0.06)",
    background: "#0b0b0b",
  },
  headTitle: {
    margin: 0,
    color: "#fff",
    fontWeight: 800,
  },
  headBtn: {
    marginLeft: "auto",
    padding: "8px 12px",
    borderRadius: 8,
    border: "1px solid rgba(255,255,255,0.24)",
    background: "rgba(255,255,255,0.08)",
    color: "#fff",
    cursor: "pointer",
  },
  body: {
    padding: 18,
    overflow: "auto" as const,
    background: "#fff",
  },
};

/* ================== 모달 내부 UI 보조 스타일 ================== */
const StatGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0,1fr));
  gap: 12px;
  margin: 10px 0 18px;
  @media (max-width: 720px) { grid-template-columns: 1fr; }
`;
const StatCard = styled.div`
  background: rgba(0,0,0,.04);
  border: 1px solid rgba(0,0,0,.08);
  border-radius: 12px;
  padding: 12px 14px;
  b { display:block; margin-bottom:6px; color: ${BLACK}; }
  p { margin:0; color: ${BLACK}; }
`;
const Pill = styled.span`
  display:inline-block;
  padding: 6px 10px;
  border-radius: 999px;
  background: #111;
  color:#FFD84D;
  font-size:12px;
  font-weight:800;
  margin: 0 8px 8px 0;
`;
const TwoCol = styled.div`
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 18px;
  @media (max-width: 900px) { grid-template-columns: 1fr; }
`;
const ImageGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
  margin-top: 12px;
  width: 100%;
  figure { margin: 0; }
  img {
    width: 100%;
    height: auto;
    max-height: 700px;
    object-fit: contain;
    display: block;
    border-radius: 10px;
    box-shadow: 0 8px 20px rgba(0,0,0,.25);
  }
  figcaption {
    margin-top: 10px;
    font-size: 16px;
    font-weight: 600;
    color: #333;
    text-align: center;
  }
`;
const FullRow = styled.div`
  grid-column: 1 / -1;
`;
const Bullet = styled.li`
  margin: 6px 0; line-height: 1.6;
  color: ${BLACK};
  code { color:#b91c1c; }
  b { color: ${BLACK}; }
`;

/* ================== 인라인(기존) 스타일들 ================== */
const styles = {
  container: {
    minHeight: "100vh",
    position: "relative" as const,
    overflow: "hidden" as const,
    background:
      "radial-gradient(1200px 600px at 10% -10%, rgba(255,255,255,.45), transparent 60%), #FFD84D",
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Pretendard, Malgun Gothic, sans-serif',
  },
  infoDock: {
    position: "fixed" as const,
    top: 24,
    right: 24,
    width: "min(440px, 42vw)",
    padding: "16px 16px 14px",
    borderRadius: 18,
    background: "rgba(255,255,255,.7)",
    backdropFilter: "blur(12px) saturate(140%)",
    border: "1px solid rgba(0,0,0,.06)",
    boxShadow: "0 18px 40px rgba(0,0,0,.12)",
    zIndex: 40,
    animation: "su-slide-in .35s ease both",
  },
  infoTop: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  infoKicker: {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    fontSize: 12,
    fontWeight: 900,
    letterSpacing: ".06em",
    textTransform: "uppercase" as const,
    color: BLACK,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 900,
    letterSpacing: "-0.01em",
    color: BLACK,
    marginTop: 2,
  },
  infoDesc: {
    margin: "6px 0 10px",
    color: "#111827",
    opacity: 0.95,
    lineHeight: 1.55,
  },
  chipRow: { display: "flex", flexWrap: "wrap" as const, gap: 6, marginBottom: 8 },
  chip: {
    padding: "6px 10px",
    borderRadius: 999,
    background: "#111",
    color: "#FFD84D",
    fontSize: 12,
    fontWeight: 800,
  },
  codeDark: {
    background: "#0f172a",
    color: "#fff",
    padding: "10px 12px",
    borderRadius: 12,
    fontFamily:
      'ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,"Liberation Mono","Courier New",monospace',
    fontSize: 12,
    marginBottom: 6,
    whiteSpace: "nowrap" as const,
    overflow: "hidden" as const,
    textOverflow: "ellipsis" as const,
  },
  codeLight: {
    background: "rgba(0,0,0,.06)",
    color: "#0f172a",
    padding: "10px 12px",
    borderRadius: 12,
    fontFamily:
      'ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,"Liberation Mono","Courier New",monospace',
    fontSize: 12,
    whiteSpace: "nowrap" as const,
    overflow: "hidden" as const,
    textOverflow: "ellipsis" as const,
  },
  infoActions: { display: "flex", gap: 10, marginTop: 10 },
  smallAction: {
    fontSize: 12,
    padding: "8px 12px",
    borderRadius: 10,
    background: "#111",
    color: "#fff",
    border: 0,
    fontWeight: 800,
    cursor: "pointer",
  },
  hero: {
    position: "relative" as const,
    minHeight: "100vh",
    display: "grid",
    placeItems: "center",
    padding: "min(7vh,80px) 28px 160px",
  },
  marqueeWrap: {
    position: "relative" as const,
    display: "inline-block",
    padding: "28px 40px",
    borderRadius: 18,
    background: "rgba(17,17,17,.92)",
    border: "8px solid #2a1a00",
    boxShadow: "0 24px 60px rgba(0,0,0,.35)",
    zIndex: 3,
    animation: "su-fade-up .6s ease both",
  },
  title: {
    margin: 0,
    fontWeight: 900,
    fontSize: "clamp(40px, 7.6vw, 92px)",
    letterSpacing: "-0.02em",
    background:
      "linear-gradient(90deg, #FFD84D 0%, #fff 50%, #FFD84D 100%)",
    WebkitBackgroundClip: "text",
    backgroundClip: "text",
    color: "transparent",
    animation: "su-shimmer 4.5s linear infinite",
  },
  subtitle: {
    marginTop: 10,
    textAlign: "center" as const,
    fontWeight: 700,
    fontSize: "clamp(15px, 2.2vw, 22px)",
    color: "rgba(255,255,255,.9)",
  },
  bulb: (x: number, y: number, d = 0) => ({
    position: "absolute" as const,
    left: x,
    top: y,
    width: 14,
    height: 14,
    borderRadius: 999,
    background:
      "radial-gradient(circle at 30% 30%, #fff, #FFD84D 45%, #a57a00 78%)",
    boxShadow:
      "0 0 10px rgba(255,216,77,.95), 0 0 20px rgba(255,216,77,.65), inset 0 -2px 6px rgba(0,0,0,.35)",
    animation: `su-twinkle 2.4s ease-in-out ${d}s infinite`,
  }),
  spotlightFixed: {
    position: "absolute" as const,
    top: "-6vh",
    left: "50%",
    transform: "translateX(-50%)",
    width: "70vw",
    height: "72vh",
    transformOrigin: "50% 0%",
    clipPath: "polygon(50% 0%, 10% 100%, 90% 100%)",
    background:
      "linear-gradient(to bottom, rgba(255,250,220,.65), rgba(255,250,220,.18) 55%, rgba(255,250,220,0) 90%)",
    mixBlendMode: "screen" as const,
    filter: "blur(1px)",
    opacity: 0.6,
    zIndex: 2,
    animation: "su-pulse 3s ease-in-out infinite",
  },
  curtain: (side: "left" | "right") => ({
    position: "absolute" as const,
    top: 0,
    bottom: 0,
    [side]: 0,
    width: "clamp(120px, 16vw, 260px)",
    background:
      "repeating-linear-gradient(90deg, #8b0000, #8b0000 14px, #a00000 14px, #a00000 28px)",
    boxShadow:
      side === "left"
        ? "10px 0 30px rgba(0,0,0,.25)"
        : "-10px 0 30px rgba(0,0,0,.25)",
    zIndex: 1,
  }),
  valance: {
    position: "absolute" as const,
    top: 0,
    left: 0,
    right: 0,
    height: 120,
    background:
      "repeating-linear-gradient(90deg, #7f0000, #7f0000 16px, #990000 16px, #990000 32px)",
    borderBottomLeftRadius: "0 60px",
    borderBottomRightRadius: "0 60px",
    boxShadow: "0 12px 30px rgba(0,0,0,.35)",
    zIndex: 2,
  },
  stage: {
    position: "absolute" as const,
    bottom: 0,
    left: "50%",
    transform: "translateX(-50%)",
    width: "min(1200px, 92vw)",
    height: 220,
    background:
      "radial-gradient(100% 60% at 50% 10%, rgba(255,255,255,.25), rgba(255,255,255,0) 40%), linear-gradient(to bottom, #2a1a00, #0b0904 55%, #000 100%)",
    borderTopLeftRadius: "50% 35%",
    borderTopRightRadius: "50% 35%",
    boxShadow:
      "0 -20px 60px rgba(0,0,0,.35), inset 0 14px 40px rgba(255,255,255,.06)",
    zIndex: 3,
  },
  footRow: {
    position: "absolute" as const,
    left: "5%",
    right: "5%",
    bottom: 18,
    height: 10,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  footBulb: (delay = 0) => ({
    width: 10,
    height: 10,
    borderRadius: 999,
    background:
      "radial-gradient(circle at 30% 30%, #fff, #ffef9a 55%, #d1a300 85%)",
    boxShadow:
      "0 0 8px rgba(255,239,154,.8), 0 0 16px rgba(255,239,154,.55), inset 0 -2px 4px rgba(0,0,0,.35)",
    animation: `su-twinkle 2s ease-in-out ${delay}s infinite`,
  }),
  dollWrap: {
    position: "absolute" as const,
    bottom: 160,
    left: "50%",
    transform: "translateX(-50%)",
    width: "clamp(80px, 10vw, 130px)",
    height: "clamp(80px, 10vw, 130px)",
    zIndex: 4,
    animation: "su-bob 3.6s ease-in-out infinite",
    filter: "drop-shadow(0 10px 20px rgba(0,0,0,.35))",
  },
  dollSvg: {
    width: "100%",
    height: "100%",
    display: "block",
    transformOrigin: "50% 70%",
    animation: "su-rotate 9s linear infinite",
  },
} as const;

/* 전역 CSS */
const globalStyles = `
  *{box-sizing:border-box}
  @keyframes su-fade-up {from{opacity:0; transform:translateY(14px)} to{opacity:1; transform:translateY(0)}}
  @keyframes su-slide-in {from{opacity:0; translate:0 -8px} to{opacity:1; translate:0 0}}
  @keyframes su-shimmer {0%{background-position:0 0}100%{background-position:200% 0}}
  @keyframes su-twinkle {0%,100%{filter:brightness(1)}50%{filter:brightness(1.35)}}
  @keyframes su-pulse {0%,100%{opacity:.55} 50%{opacity:.75}}
  @keyframes su-rotate {0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}
  @keyframes su-bob {0%,100%{transform:translate(-50%,0)}50%{transform:translate(-50%,-6px)}}
  .su-noise{
    position:fixed; inset:0; pointer-events:none; z-index:0;
    background-image:url("data:image/svg+xml;utf8,\
      <svg xmlns='http://www.w3.org/2000/svg' width='160' height='160' viewBox='0 0 160 160'>\
        <filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' /></filter>\
        <rect width='100%' height='100%' filter='url(%23n)' opacity='.03'/>\
      </svg>");
    background-size:320px 320px;
  }
  /* 혹시 모를 상위 테마의 흰색 강제 컬러를 무력화 */
  .showu-force-black, .showu-force-black * {
    color: #0b0b0b !important;
    -webkit-text-fill-color: #0b0b0b !important;
    fill: #0b0b0b !important;
    stroke: #0b0b0b !important;
  }
`;

const ShowU: React.FC<Props> = ({ active = true, preset = "default" }) => {
  const navigate = useNavigate();
  const [openDetail, setOpenDetail] = useState(false);

  const BG_PRESETS = SHOWU_THEMES;
  const [searchParams] = useSearchParams();
  const bgKey = (searchParams.get("preset") || preset || "default").toLowerCase() as keyof typeof BG_PRESETS;
  const bgTheme = BG_PRESETS[bgKey] ?? BG_PRESETS.default;

  // 전역 스타일 주입/해제
  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = globalStyles;
    document.head.appendChild(style);
    return () => style.remove();
  }, []);

  // 마키 박스 크기
  const marqueeRef = useRef<HTMLDivElement | null>(null);
  const [frame, setFrame] = useState({ w: 0, h: 0 });
  useEffect(() => {
    if (!marqueeRef.current) return;
    const el = marqueeRef.current;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      setFrame({ w: r.width, h: r.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // 전구 좌표
  const marqueeBulbs = useMemo(() => {
    const bulbs: { x: number; y: number; d: number }[] = [];
    const { w, h } = frame;
    if (!w || !h) return bulbs;
    const gap = 26;
    const inset = 10;
    const nTop = Math.max(1, Math.floor((w - inset * 2) / gap));
    const nSide = Math.max(1, Math.floor((h - inset * 2) / gap));

    for (let i = 0; i <= nTop; i++) {
      const x = inset + (i / nTop) * (w - inset * 2);
      bulbs.push({ x, y: -inset, d: Math.random() * 1.6 });
      bulbs.push({ x, y: h + inset - 2, d: Math.random() * 1.6 });
    }
    for (let i = 0; i <= nSide; i++) {
      const y = inset + (i / nSide) * (h - inset * 2);
      bulbs.push({ x: -inset, y, d: Math.random() * 1.6 });
      bulbs.push({ x: w + inset - 2, y, d: Math.random() * 1.6 });
    }
    return bulbs;
  }, [frame]);

  if (!active) return null;

  /* 이미지 소스 배열 */
  const IMAGE_SOURCES = [
    { src: "/assets/showu-detail.png", cap: "메인 페이지" },
    { src: "/assets/showu-hero.png", cap: "서비스 소개 섹션" },
  ];

  return (
    <div
      style={{
        ...styles.container,
        background: `radial-gradient(1200px 600px at 10% -10%, rgba(255,255,255,.45), transparent 60%),
                 linear-gradient(180deg, ${bgTheme.bg1}, ${bgTheme.bg2})`,
      }}
    >
      <div className="su-noise" />
      <button
        onClick={() => navigate("/")}
        style={{
          position: "fixed",
          top: 20,
          left: 20,
          zIndex: 500,
          padding: "8px 14px",
          borderRadius: "8px",
          background: "#0b1430",
          color: "#fff",
          fontWeight: 700,
          border: "1px solid rgba(255,255,255,.3)",
          cursor: "pointer",
          boxShadow: "0 4px 12px rgba(0,0,0,.25)",
        }}
      >
        ← 돌아가기
      </button>

      {/* 우상단 요약 카드 */}
      <aside style={styles.infoDock}>
        <div style={styles.infoTop}>
          <div style={styles.infoKicker}>🎭 프로젝트</div>
          <button style={styles.smallAction} onClick={() => setOpenDetail(true)}>
            자세히 보기
          </button>
        </div>

        <div style={styles.infoTitle}>ShowU — 뮤지컬 VOD 플랫폼</div>
        <p style={styles.infoDesc}>
          2024.09~12 / React + Styled-Components, Node/Express API 연동.
          목록 → 상세(재생·좋아요·댓글·신고) → 업로드(4단계) 풀 플로우 구현.
        </p>

        <div style={styles.chipRow}>
          <span style={styles.chip}>VOD</span>
          <span style={styles.chip}>댓글·신고</span>
          <span style={styles.chip}>업로드 모달</span>
          <span style={styles.chip}>추천/인기/필터</span>
          <span style={styles.chip}>JWT</span>
          <span style={styles.chip}>REST</span>
        </div>

        <div style={styles.codeDark}>GET /vod · GET /vod/info/:id · GET /vod/comment/video/:id</div>
        <div style={styles.codeLight}>POST /vod/video · POST /vod/info/:id/likes · PUT/DELETE /vod/*</div>
      </aside>

      {/* 무대 상단 발란스 & 커튼 */}
      <div style={styles.valance} />
      <div style={styles.curtain("left")} />
      <div style={styles.curtain("right")} />

      {/* 고정 스포트라이트 */}
      <div style={styles.spotlightFixed} />

      {/* 히어로 */}
      <section style={styles.hero}>
        <div ref={marqueeRef} style={styles.marqueeWrap}>
          {/* 전구 프레임 */}
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: frame.w,
              height: frame.h,
              pointerEvents: "none",
              transform: "translate(-15px, -16px)",
            }}
          >
            {marqueeBulbs.map((b, i) => (
              <span key={i} style={styles.bulb(b.x, b.y, b.d)} />
            ))}
          </div>

          <h1 style={styles.title}>Show&nbsp;U</h1>
          <p style={styles.subtitle}>
            무대의 감동을 집에서. 뮤지컬 중심의 VOD → 업로드까지.
          </p>
        </div>

        {/* 무대 플로어 + 풋라이트 */}
        <div style={styles.stage}>
          <div style={styles.footRow}>
            {Array.from({ length: 22 }).map((_, i) => (
              <span key={i} style={styles.footBulb((i % 2) * 0.6)} />
            ))}
          </div>
        </div>
      </section>

      {/* 상세 모달 */}
      {openDetail && (
        <AnimatePresence>
          <>
            {/* 배경 클릭 → 닫기 */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpenDetail(false)}
              style={modal.backdrop}
            />
            {/* 중앙 레이어 */}
            <div style={modal.centerLayer}>
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                style={modal.card}
                role="dialog"
                aria-modal="true"
                aria-labelledby="showu-modal-title"
              >
                {/* 헤더 */}
                <div style={modal.head}>
                  <h3 id="showu-modal-title" style={modal.headTitle}>
                    ShowU — 상세 내용
                  </h3>
                  <button onClick={() => setOpenDetail(false)} style={modal.headBtn}>
                    닫기
                  </button>
                </div>

                {/* 본문 (각 요소에 직접 검정색 지정) */}
                <div style={{ ...modal.body }}>
                  {/* 1. 프로젝트 개요 */}
                  <section>
                    <h4 style={{ color: BLACK }}>프로젝트 개요</h4>
                    <TwoCol>
                      <div>
                        <p style={{ color: BLACK }}>
                          <b style={{ color: BLACK }}>ShowU (가칭)</b> — 뮤지컬 중심의 VOD · 커뮤니티 플랫폼입니다.
                          목록 → 상세(재생/좋아요/댓글/신고) → 업로드까지 풀 플로우를 구현했습니다.
                        </p>

                        <StatGrid>
                          <StatCard>
                            <b>기간</b>
                            <p>2024.09 ~ 2024.12 (약 3개월)</p>
                          </StatCard>
                          <StatCard>
                            <b>역할</b>
                            <p>프론트엔드(React/Styled-Components), 백엔드 연동(REST)</p>
                          </StatCard>
                          <StatCard>
                            <b>주요 기능</b>
                            <p>목록/상세/업로드 · 좋아요/댓글/신고</p>
                          </StatCard>
                        </StatGrid>

                        <div>
                          <Pill>VOD</Pill>
                          <Pill>다단계 업로드</Pill>
                          <Pill>댓글·신고</Pill>
                          <Pill>추천/인기/필터</Pill>
                          <Pill>JWT</Pill>
                          <Pill>REST</Pill>
                        </div>
                      </div>

                      <FullRow>
                        <h4 style={{ color: BLACK }}>📸 서비스 스크린샷</h4>
                        <ImageGrid>
                          {IMAGE_SOURCES.map((img, idx) => (
                            <figure key={idx}>
                              <img src={img.src} alt={img.cap} />
                              <figcaption>{img.cap}</figcaption>
                            </figure>
                          ))}
                        </ImageGrid>
                      </FullRow>
                    </TwoCol>
                  </section>

                  {/* 2. 개발 동기 및 목표 */}
                  <section>
                    <h4 style={{ color: BLACK }}>개발 동기 및 목표</h4>
                    <ul style={{ color: BLACK, margin: "0 0 0 18px" }}>
                      <Bullet style={{ color: BLACK }}>
                        유튜브와 같은 영상 플랫폼을 직접 구현하며, 프런트의 <b style={{ color: BLACK }}>동적 UI/UX</b>와 <b style={{ color: BLACK }}>백엔드 연동</b> 경험 축적
                      </Bullet>
                      <Bullet style={{ color: BLACK }}>
                        <b style={{ color: BLACK }}>컴포넌트 단위 설계</b>를 심도 있게 학습하고 <b style={{ color: BLACK }}>RESTful CRUD</b> 흐름 체득
                      </Bullet>
                      <Bullet style={{ color: BLACK }}>
                        회원 상태 분기, 목록→상세→업로드 <b style={{ color: BLACK }}>풀 플로우</b> 완성, 다단계 업로드 UX
                      </Bullet>
                    </ul>
                  </section>

                  {/* 3. 기술 스택 */}
                  <section>
                    <h4 style={{ color: BLACK }}>기술 스택</h4>
                    <ul style={{ color: BLACK, margin: "0 0 0 18px" }}>
                      <Bullet style={{ color: BLACK }}>
                        <b style={{ color: BLACK }}>프론트엔드</b>: React(Hooks), react-router-dom v6, styled-components, FontAwesome, axios/fetch, LocalStorage(JWT)
                      </Bullet>
                      <Bullet style={{ color: BLACK }}>
                        <b style={{ color: BLACK }}>백엔드(API)</b>: Node.js + Express, JWT 인증 미들웨어
                      </Bullet>
                      <Bullet style={{ color: BLACK }}>
                        <b style={{ color: BLACK }}>DB</b>: MongoDB(Mongoose)
                      </Bullet>
                      <Bullet style={{ color: BLACK }}>
                        <b style={{ color: BLACK }}>설계</b>: Container/Presentational 분리, REST 규약 준수
                      </Bullet>
                    </ul>
                  </section>

                  {/* 4. 주요 화면 및 기능 소개 */}
                  <section>
                    <h4 style={{ color: BLACK }}>주요 화면 및 기능 소개</h4>

                    <h5 style={{ margin: "10px 0 4px", color: BLACK }}>4.1. 홈 / 영상 목록</h5>
                    <ul style={{ color: BLACK, margin: "0 0 0 18px" }}>
                      <Bullet style={{ color: BLACK }}>
                        전체 리스트 <code style={{ color: BLACK }}>GET /vod</code> → 상태 저장, <b style={{ color: BLACK }}>랜덤 추천</b>·<b style={{ color: BLACK }}>뮤지컬 랜덤</b>·<b style={{ color: BLACK }}>인기 Top</b>(likes) 섹션 구성
                      </Bullet>
                      <Bullet style={{ color: BLACK }}>카드/슬라이더 UI, 카테고리 이동 시 상단 스크롤</Bullet>
                    </ul>

                    <h5 style={{ margin: "12px 0 4px", color: BLACK }}>4.2. 영상 재생 (Play)</h5>
                    <ul style={{ color: BLACK, margin: "0 0 0 18px" }}>
                      <Bullet style={{ color: BLACK }}>
                        경로 <code style={{ color: BLACK }}>/vod/play/:id</code>, <code style={{ color: BLACK }}>&lt;video controls&gt;</code>로 재생
                      </Bullet>
                    </ul>

                    <h5 style={{ margin: "12px 0 4px", color: BLACK }}>4.3. 비회원 리스트</h5>
                    <ul style={{ color: BLACK, margin: "0 0 0 18px" }}>
                      <Bullet style={{ color: BLACK }}>비로그인 시 좋아요/댓글 등 액션 제한 및 로그인 유도</Bullet>
                    </ul>

                    <h5 style={{ margin: "12px 0 4px", color: BLACK }}>4.4. 영상 상세 (VideoDetail)</h5>
                    <ul style={{ color: BLACK, margin: "0 0 0 18px" }}>
                      <Bullet style={{ color: BLACK }}>
                        기본 정보 <code style={{ color: BLACK }}>GET /vod/info/:id</code>, 좋아요 <code style={{ color: BLACK }}>POST /vod/info/:id/likes</code>
                      </Bullet>
                      <Bullet style={{ color: BLACK }}>
                        탭(추천/상세), <b style={{ color: BLACK }}>댓글 CRUD</b> <code style={{ color: BLACK }}>GET/POST/PUT/DELETE</code>, 신고 모달
                      </Bullet>
                      <Bullet style={{ color: BLACK }}>사이드 추천(랜덤 4)</Bullet>
                    </ul>

                    <h5 style={{ margin: "12px 0 4px", color: BLACK }}>4.5. ShowU 전용 상세 (ShowuVideo)</h5>
                    <ul style={{ color: BLACK, margin: "0 0 0 18px" }}>
                      <Bullet style={{ color: BLACK }}>
                        유저 <code style={{ color: BLACK }}>GET /vod/user</code> · 상세 <code style={{ color: BLACK }}>GET /vod/showuinfo/:id/showu</code> · 리스트 <code style={{ color: BLACK }}>GET /vod/showuvideo</code>
                      </Bullet>
                      <Bullet style={{ color: BLACK }}>
                        댓글 CRUD & 대댓글, 업로더 닉네임 조회 <code style={{ color: BLACK }}>GET /vod/upload/:id/name</code>
                      </Bullet>
                      <Bullet style={{ color: BLACK }}>추천 사이드바(랜덤 4)</Bullet>
                    </ul>

                    <h5 style={{ margin: "12px 0 4px", color: BLACK }}>4.6. 내 영상 업로드 (ShowuInsert)</h5>
                    <ul style={{ color: BLACK, margin: "0 0 0 18px" }}>
                      <Bullet style={{ color: BLACK }}>
                        파일 선택(영상 형식 검증) → <b style={{ color: BLACK }}>다단계 UI</b>(①세부정보 ②동영상 요소 ③검토 ④공개 상태)
                      </Bullet>
                      <Bullet style={{ color: BLACK }}>
                        최종 업로드 <code style={{ color: BLACK }}>POST /vod/video</code> (FormData + JWT)
                      </Bullet>
                    </ul>
                  </section>

                  {/* 5. 아키텍처 및 컴포넌트 구조 */}
                  <section>
                    <h4 style={{ color: BLACK }}>아키텍처 및 컴포넌트 구조</h4>
                    <p style={{ color: BLACK }}>
                      Container/Presentational 분리. 기능별 폴더링(Vod, ShowuVideo, Play, NonLogin, MyShowu 등).
                      styled-components로 화면 단위 스타일 분리.
                    </p>
                    <pre
                      style={{
                        background: "black",
                        padding: "12px",
                        borderRadius: 8,
                        overflow: "auto",
                        color: "#ffe58f",
                      }}
                    >
{`src/
├─ components/
│  ├─ Vod/
│  │  ├─ Vod.jsx
│  │  ├─ VodContainer.js
│  │  └─ style.js
│  ├─ ShowuVideo/
│  │  ├─ ShowuVideo.jsx
│  │  ├─ ShowuVideoContainer.js
│  │  └─ style.js
│  ├─ Play/
│  │  ├─ Play.jsx
│  │  ├─ PlayContainer.js
│  ├─ NonLogin/
│  │  ├─ NonLogin.jsx
│  │  ├─ NonLoginContainer.js
│  │  └─ style.js
│  ├─ MyShowu/
│  │  ├─ showuInsert.jsx
│  │  ├─ MyShowuContainer.js
│  │  └─ style.js
│  └─ Musical/
│     ├─ Musical.jsx
│     └─ MusicalContainer2.js
├─ routers/
├─ App.jsx
└─ index.jsx`}
                    </pre>
                  </section>

                  {/* 6. 핵심 도전 과제 및 해결 */}
                  <section>
                    <h4 style={{ color: BLACK }}>핵심 도전 과제 및 해결</h4>
                    <ul style={{ color: BLACK, margin: "0 0 0 18px" }}>
                      <Bullet style={{ color: BLACK }}>
                        <b style={{ color: BLACK }}>로그인 분기</b>: LocalStorage JWT로 보호 API 접근 제어
                      </Bullet>
                      <Bullet style={{ color: BLACK }}>
                        <b style={{ color: BLACK }}>다단계 업로드</b>: 단계별 검증/진행, UX 시퀀스 컴포넌트
                      </Bullet>
                      <Bullet style={{ color: BLACK }}>
                        <b style={{ color: BLACK }}>댓글 옵션 토글</b>: 외부 클릭 감지로 옵션 자동 닫힘
                      </Bullet>
                      <Bullet style={{ color: BLACK }}>
                        <b style={{ color: BLACK }}>슬라이더/카드</b>: 랜덤/정렬/슬라이드 인덱스로 동적 UI
                      </Bullet>
                    </ul>
                  </section>

                  {/* 7. UI/UX 디자인 및 스타일 가이드 */}
                  <section>
                    <h4 style={{ color: BLACK }}>UI/UX 디자인 및 스타일 가이드</h4>
                    <ul style={{ color: BLACK, margin: "0 0 0 18px" }}>
                      <Bullet style={{ color: BLACK }}>컬러: 배경 #000, 텍스트 #fff, 강조 #FFD400</Bullet>
                      <Bullet style={{ color: BLACK }}>타이포: 시스템 폰트, 굵은 헤더/버튼</Bullet>
                      <Bullet style={{ color: BLACK }}>레이아웃: Flex 중심, 카드 고정폭, 가로 스크롤 숨김</Bullet>
                      <Bullet style={{ color: BLACK }}>모달/스텝: 반투명 배경 + 다단계 시퀀스</Bullet>
                    </ul>
                  </section>

                  {/* 8. 배운 점 & 향후 개선 방향 */}
                  <section>
                    <h4 style={{ color: BLACK }}>배운 점 & 향후 개선 방향</h4>
                    <ul style={{ color: BLACK, margin: "0 0 0 18px" }}>
                      <Bullet style={{ color: BLACK }}>
                        Hooks·라우팅·JWT 연동, 컴포넌트 디자인 시스템, 다단계 UX
                      </Bullet>
                      <Bullet style={{ color: BLACK }}>
                        <b style={{ color: BLACK }}>개선</b>: 반응형, Axios 인스턴스/유틸 모듈화, Redux/Context, 에러/토스트, 로딩 스켈레톤, 애니메이션 고도화, 토큰 갱신
                      </Bullet>
                    </ul>
                  </section>

                  {/* 9. 프로젝트 시연 */}
                  <section>
                    <h4 style={{ color: BLACK }}>프로젝트 시연</h4>
                    <ul style={{ color: BLACK, margin: "0 0 0 18px" }}>
                      <Bullet style={{ color: BLACK }}>로그인 전 목록: 추천/인기/뮤지컬 카드 섹션</Bullet>
                      <Bullet style={{ color: BLACK }}>로그인 후 상세: 비디오 플레이어, 메타, 좋아요/댓글, 탭</Bullet>
                      <Bullet style={{ color: BLACK }}>업로드 모달: ①세부정보 → ②요소 → ③검토 → ④공개 상태</Bullet>
                    </ul>
                  </section>

                  {/* 10. 결론 */}
                  <section>
                    <h4 style={{ color: BLACK }}>결론</h4>
                    <p style={{ color: BLACK }}>
                      목록 → 상세 → 댓글/좋아요/신고 → 업로드까지 영상 서비스의 핵심 흐름을
                      풀스택 관점에서 구축했습니다.
                    </p>
                  </section>

                  {/* 11. 시퀀스 */}
                  <section>
                    <h4 style={{ color: BLACK }}>시퀀스</h4>
                    <p style={{ color: BLACK }}>
                      ① 홈(영상 목록) ② Play(재생) ③ VideoDetail(상세/댓글/추천) ④ ShowuVideo(내 영상 상세/신고) ⑤ MyShowU(업로드)
                    </p>
                  </section>
                </div>
              </motion.div>
            </div>
          </>
        </AnimatePresence>
      )}
    </div>
  );
};

export default ShowU;
