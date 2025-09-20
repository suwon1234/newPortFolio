import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import styled, { keyframes } from "styled-components";
import { motion } from "framer-motion";
// Purgo 물방울 + Band:IT + Movie 전용 스타일 (Detailstyle.ts에 정의)
import {
  Drop,
  BanditWrap,
  BanditGrid,
  BanditCenter,
  BanditRing,
  BanditCore,
  BanditLabel,
  BanditScanLine,
  BanditNoise,
  MovieWrap, Screen, ScreenFeather, Projector, ProjectorBeam, Dust,
  AudienceRows, AisleLights, Curtains, Ceiling, MovieVignette, ScreenTitle
} from "./Detailstyle.ts";

/* =========================================================
 * 3D 틸트 카드 (5장 고정, 가로 한 줄, 중앙 정렬)
 * - 'purgo'  : Purgo 물방울
 * - 'showu'  : Show U 배경 + 중앙 큰 로고
 * - 'reuse'  : Re:Use 민트톤 ♻ 배경
 * - 'bandit' : Band:IT 네온/그리드/스캐너
 * - 'movie'  : 영화 리뷰 커뮤니티 포스터 연출
 * =======================================================*/

export type TiltCardItem = {
  id: string | number;
  image?: string;
  title: string;
  description?: string;
};

export type TiltCardsProps = {
  items: TiltCardItem[];
  className?: string;
  onSelect?: (item: TiltCardItem) => void; 
};

const returnEasing = "cubic-bezier(0.445, 0.05, 0.55, 0.95)";

// 레이아웃 상수
const CARDS = 5;
const GAP = 18;
const R = 0.75; // width / height = 3/4
const MIN_W = 160;
const MAX_W = 420;
const V_PADDING = 24;

// 틸트/패럴랙스 강도
const MAX_TILT = 18; // deg
const PARALLAX = 36; // px

const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, n));

/* fallback 배경 5장 */
const FALLBACK_IMAGES: string[] = [
  "https://source.unsplash.com/MHNjEBeLTgw/1200x1600",
  "https://source.unsplash.com/l0SiVK5WBH0/1200x1600",
  "https://source.unsplash.com/TOCiANRxc_4/1200x1600",
  "https://source.unsplash.com/aQL62sPgPlc/1200x1600",
  "https://source.unsplash.com/k1bRs5Nvq4c/1200x1600",
];

/* 기본 5개 */
const DEFAULTS: TiltCardItem[] = [
  { id: "purgo",  title: "Purgo — AI 욕설 순화 서비스", description: "감성 하늘/구름 + 말풍선 인터랙션" },
  { id: "showu",  title: "Show U — 뮤지컬 OTT",        description: "영상 업로드/재생, 퍼블리싱 & 애니메이션" },
  { id: "reuse",  title: "Re:Use — 중고 거래",          description: "이미지 업로드, 게시물 CRUD, Kafka 비동기" },
  { id: "bandit", title: "BAND:IT — AI 로고 생성",      description: "모델 연동·생성 이미지 저장/반환" },
  { id: "movie",  title: "영화 리뷰 커뮤니티",           description: "댓글·좋아요·리뷰 CRUD UI" },
];

const normalizeToFive = (arr: TiltCardItem[]): TiltCardItem[] => {
  const src = arr?.length ? arr : DEFAULTS;
  if (src.length === CARDS) return src;
  if (src.length > CARDS) return src.slice(0, CARDS);
  const out: TiltCardItem[] = [...src];
  let i = 0;
  while (out.length < CARDS) {
    const base = src[i % src.length];
    out.push({ ...base, id: `${base.id}__dup${i + 1}` });
    i++;
  }
  return out;
};

/* 컨테이너 크기 관찰 */
function useResize(ref: React.RefObject<HTMLElement>) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const cr = entries[0].contentRect;
      setSize({ w: cr.width, h: cr.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

const Card3D: React.FC<{
  id: string | number;
  image?: string;
  title: string;
  description?: string;
  index: number;
  cardW: number;
  onSelect?: () => void;
}> = ({ id, image, title, description, index, cardW ,onSelect}) => {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [hover, setHover] = useState(false);
  const [mouse, setMouse] = useState({ x: 0, y: 0 });

  const onMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    setMouse({ x: dx, y: dy });
  }, []);

  const onMouseEnter = useCallback(() => setHover(true), []);
  const onMouseLeave = useCallback(() => {
    setHover(false);
    setMouse({ x: 0, y: 0 });
  }, []);

  // 틸트 정규화
  const cardH = Math.round(cardW / R);
  const px = clamp(mouse.x / (cardW / 2), -1, 1);
  const py = clamp(mouse.y / (cardH / 2), -1, 1);
  const rotateX = hover ? -py * MAX_TILT : 0;
  const rotateY = hover ?  px * MAX_TILT : 0;

  // 카드 종류 감지
  const isPurgo =
    index === 0 || String(id).toLowerCase() === "purgo" || /purgo/i.test(title);
  const isShowU =
    String(id).toLowerCase().includes("showu") ||
    String(id).toLowerCase().includes("show u") ||
    /show\s*u/i.test(title);
  const isReuse =
    String(id).toLowerCase().includes("reuse") || /re:?use/i.test(title);
  const isBandit =
    String(id).toLowerCase().includes("band") || /band[:\s-]*it/i.test(title);
  const isMovie =
    String(id).toLowerCase().includes("movie") || /review|리뷰|영화/i.test(title);

  // 엣지(틈) 색
  const edgeColor =
    isPurgo ? "#c2dfff" :
    isShowU ? "#f7d64a" :
    isReuse ? "#8fdab3" :
    isBandit ? "#0b1633" :
    isMovie ? "#781028" :
    "#2b2b2b";

  // 일반 카드 배경 URL
  const bgUrl = image && image.trim()
    ? image
    : FALLBACK_IMAGES[index % FALLBACK_IMAGES.length];

  return (
    <Item
      ref={wrapRef}
      onMouseMove={onMouseMove}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={onSelect} 
      tabIndex={0} 
      onKeyDown={(e) => {                  
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect?.();
        }
      }}
      initial={{ opacity: 0, x: 60 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ type: "spring", stiffness: 120, damping: 18, delay: index * 0.06 }}
      style={{ perspective: 800 }}
    >
      <Card
        style={{
          width: Math.round(cardW),
          transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
        }}
      >
        <EdgePaint color={edgeColor} />

        {isBandit ? (
          <BanditWrap style={{ transform: `translateX(${-px * PARALLAX}px) translateY(${-py * PARALLAX}px)` }}>
            <BanditGrid />
            <BanditCenter>
              <BanditRing />
              <BanditRing />
              <BanditCore>
                <BanditLabel>BAND:IT</BanditLabel>
              </BanditCore>
            </BanditCenter>
            <BanditScanLine />
            <BanditNoise />
          </BanditWrap>
        ) : isPurgo ? (
          <PurgoWrap style={{ transform: `translateX(${-px * PARALLAX}px) translateY(${-py * PARALLAX}px)` }}>
            <Drop small>
              <h2 style={{ color: "#000", zIndex: 1 }}>Purgo API</h2>
            </Drop>
          </PurgoWrap>
        ) : isShowU ? (
          <ShowUWrap style={{ transform: `translateX(${-px * PARALLAX}px) translateY(${-py * PARALLAX}px)` }}>
            <ShowUTopBar>
              <ShowULogo>
                <span className="show">Show</span>
                <span className="u">U</span>
              </ShowULogo>
              <nav>
                <span>VOD</span>
                <span>예약</span>
                <span className="hot">HOT</span>
              </nav>
            </ShowUTopBar>

            <LogoCenter>
              <LogoBig>
                <span className="show">Show</span>
                <span className="u">U</span>
              </LogoBig>
            </LogoCenter>

            <ShowUCenter>
              <div className="badge ticket">나만의 팀 결성!</div>
              <div className="badge pill">너의 재능을 보여줘</div>
            </ShowUCenter>

            <Grain />
          </ShowUWrap>
        ) : isReuse ? (
          <ReuseWrap style={{ transform: `translateX(${-px * PARALLAX}px) translateY(${-py * PARALLAX}px)` }}>
            <ReuseLogo>Re:USE</ReuseLogo>
            <RecycleGroup style={{ transform: "translate(-50%, -50%)" }}>
              <RecycleSpinner>
                <RecycleArrow style={{ transform: "translate(-50%, -50%) rotate(0deg)" }} />
                <RecycleArrow style={{ transform: "translate(-50%, -50%) rotate(120deg)" }} />
                <RecycleArrow style={{ transform: "translate(-50%, -50%) rotate(240deg)" }} />
              </RecycleSpinner>
            </RecycleGroup>
            <EcoPill>환경을 위한 중고거래</EcoPill>
            <Grain />
          </ReuseWrap>
        ) : isMovie ? (
  <MovieWrap style={{ transform: `translateX(${-px * PARALLAX}px) translateY(${-py * PARALLAX}px)` }}>
    <Curtains />
    <Ceiling />
    <Projector />
    <ProjectorBeam />
<Screen>
  <ScreenFeather />
  <ScreenTitle>누벨바크</ScreenTitle>
</Screen>

    <AudienceRows />
    <MovieVignette />
  </MovieWrap>
        ) : (
          <>
            <Bg
              style={{
                transform: `translateX(${-px * PARALLAX}px) translateY(${-py * PARALLAX}px)`,
                backgroundImage: `url(${bgUrl})`,
                opacity: hover ? 0.85 : 0.6,
              }}
            />
            <BgOverlay />
          </>
        )}

        <Info>
          <h3 style={{ fontSize: Math.round(cardW * 0.10) }}>{title}</h3>
          {description && <p style={{ fontSize: Math.round(cardW * 0.045) }}>{description}</p>}
        </Info>
      </Card>
    </Item>
  );
};

export const TiltCards: React.FC<TiltCardsProps> = ({ items, className,onSelect }) => {
  const list = useMemo(() => normalizeToFive(items), [items]);

  // 컨테이너 크기 → 카드 폭 계산 (높이는 aspect-ratio가 보장)
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const { w: W, h: H } = useResize(wrapRef);

  // 1) 가로 기준
  const widthBased = useMemo(() => {
    if (!W) return MIN_W;
    const totalGaps = GAP * (CARDS - 1);
    return Math.floor((W - totalGaps) / CARDS);
  }, [W]);

  // 2) 세로 기준에서 얻을 수 있는 최대 "폭" (비율 3:4 유지)
  const widthFromHeight = useMemo(() => {
    if (!H) return MAX_W;
    const usableH = Math.max(0, H - V_PADDING * 2);
    const maxCardHeight = usableH * 0.9;
    return Math.floor(maxCardHeight * R); // w = h * (w/h)
  }, [H]);

  // 최종 카드 폭
  const cardW = clamp(Math.min(widthBased, widthFromHeight), MIN_W, MAX_W);
  const rowWidth = cardW * CARDS + GAP * (CARDS - 1);

  return (
    <Wrap ref={wrapRef} className={className}>
      <Row style={{ width: Math.round(rowWidth) }}>
        {list.map((it, idx) => (
          <Card3D
            key={it.id}
            id={it.id}
            image={it.image}
            title={it.title}
            description={it.description}
            index={idx}
            cardW={cardW}
            onSelect={() => onSelect?.(it)}
          />
        ))}
      </Row>
    </Wrap>
  );
};

export default TiltCards;

/* ===================== styles ===================== */
const Wrap = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;      /* 세로 중앙 */
  justify-content: center;  /* 가로 중앙 */
  overflow-x: auto;         /* 좁을 땐 가로 스크롤 */
  overflow-y: hidden;
  padding: 8px 0;
  -webkit-overflow-scrolling: touch;
`;

const Row = styled.div`
  display: inline-flex;     /* 내용 너비만큼만 → 진짜 중앙 */
  flex-wrap: nowrap;        /* 항상 가로 한 줄 */
  gap: ${GAP}px;
  align-items: flex-start;
  justify-content: center;
`;

const Item = styled(motion.div)`
  transform-style: preserve-3d;
  cursor: pointer;
`;

const Card = styled.div`
  position: relative;
  aspect-ratio: 3 / 4;      /* ✅ 비율 고정 */
  background: transparent;  /* 밑색은 EdgePaint가 담당 */
  overflow: hidden;
  border-radius: 14px;
  box-shadow:
    rgba(0, 0, 0, 0.66) 0 30px 60px 0,
    inset #333 0 0 0 5px,
    inset rgba(255, 255, 255, 0.45) 0 0 0 6px;
  transition: transform 160ms ${returnEasing}, box-shadow 220ms ${returnEasing};

  backface-visibility: hidden;
  transform-style: preserve-3d;
  will-change: transform;
`;

const EdgePaint = styled.div<{ color?: string }>`
  position: absolute;
  inset: -3px;
  background: ${({ color }) => color || "#2b2b2b"};
  border-radius: inherit;
  z-index: 0;
  pointer-events: none;
`;

const Bg = styled.div`
  position: absolute;
  inset: -20px;
  background-repeat: no-repeat;
  background-position: center;
  background-size: cover;
  transition: transform 80ms linear, opacity 240ms ${returnEasing};
  pointer-events: none;
  z-index: 1;
  background-clip: padding-box;
`;

/* Purgo 카드 */
const PurgoWrap = styled.div`
  position: absolute;
  inset: 0;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #c2dfff;
  pointer-events: none;
  border-radius: inherit;
  overflow: hidden;
  > * { pointer-events: auto; }
`;

/* ---------- Show U ---------- */
const ShowUWrap = styled.div`
  position: absolute;
  inset: 0;
  z-index: 1;
  display: grid;
  grid-template-rows: auto 1fr;
  background: radial-gradient(120% 120% at 70% 10%, #ffef82 0%, #f7d64a 40%, #f3c93a 100%);
  pointer-events: none;
  border-radius: inherit;
  overflow: hidden;
`;

const ShowUTopBar = styled.div`
  height: 18%;
  min-height: 44px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  background: rgba(0,0,0,0.85);
  color: #fff;

  nav {
    display: flex;
    gap: 10px;
    font-size: 11px;
    opacity: 0.9;

    .hot {
      padding: 2px 6px;
      border-radius: 999px;
      background: #ff3b30;
      color: #fff;
      font-weight: 700;
    }
  }
`;

const ShowULogo = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 900;
  letter-spacing: -0.02em;

  .show { font-size: 14px; }
  .u {
    font-size: 13px;
    padding: 2px 6px 3px;
    border-radius: 8px;
    background: #ffd54f;
    color: #111;
    box-shadow: inset 0 -1px 0 rgba(0,0,0,0.15);
  }
`;

/* 중앙 큰 로고 */
const LogoCenter = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1;
  pointer-events: none;
`;

const LogoBig = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: clamp(10px, 1.8vw, 18px);
  filter: drop-shadow(0 10px 22px rgba(0,0,0,.18));

  .show {
    font-size: clamp(20px, 2vw, 86px);
    font-weight: 900;
    color: #111;
    letter-spacing: -0.015em;
  }
  .u {
    font-size: clamp(20px, 2vw, 90px);
    font-weight: 900;
    border-radius: 16px;
    color: #111;
  }
`;

/* 애니메이션 키프레임: 10초 주기 */
const floatRevealLT = keyframes`
  0%   { opacity: 0; transform: translate(-28%, -22%) scale(0.96) rotate(-2deg); }
  12%  { opacity: 1; transform: translate(0, 0) scale(1) rotate(0deg); }
  50%  { opacity: 1; transform: translate(0, -4px) scale(1.01); }
  88%  { opacity: 0; transform: translate(10%, -10%) scale(0.98); }
  100% { opacity: 0; transform: translate(10%, -10%) scale(0.98); }
`;

const floatRevealRB = keyframes`
  0%   { opacity: 0; transform: translate(28%, 22%) scale(0.96) rotate(2deg); }
  12%  { opacity: 1; transform: translate(0, 0) scale(1) rotate(0deg); }
  50%  { opacity: 1; transform: translate(0, 4px) scale(1.01); }
  88%  { opacity: 0; transform: translate(-10%, 10%) scale(0.98); }
  100% { opacity: 0; transform: translate(-10%, 10%) scale(0.98); }
`;

const ShowUCenter = styled.div`
  position: relative;
  display: block;
  pointer-events: none;
  z-index: 2;

  .badge {
    position: absolute;
    font-weight: 800;
    letter-spacing: -0.01em;
    box-shadow: 0 8px 22px rgba(0,0,0,0.10), inset 0 -2px 0 rgba(0,0,0,0.15);
  }

  .ticket {
    top: 12%;
    left: 10%;
    font-size: 16px;
    color: #111;
    background: #ffec6a;
    padding: 10px 14px;
    border-radius: 12px;
    animation: ${floatRevealLT} 10s ease-in-out infinite;
  }

  .pill {
    bottom: 20%;
    right: 10%;
    font-size: 13px;
    color: rgba(0,0,0,0.75);
    background: #fff;
    border: 1px solid rgba(0,0,0,0.08);
    padding: 12px 16px;
    border-radius: 999px;
    animation: ${floatRevealRB} 10s ease-in-out infinite;
  }
`;

/* ---------- Re:Use ---------- */
const ReuseWrap = styled.div`
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  border-radius: inherit;
  overflow: hidden;
  background: radial-gradient(120% 90% at 80% 20%, #b6e9cf 0%, #a0e3c1 45%, #8fdab3 100%);
  &::before {
    content: "";
    position: absolute;
    inset: -10%;
    background:
      radial-gradient(40% 30% at 15% 85%, rgba(255,255,255,0.35) 0%, transparent 60%),
      radial-gradient(35% 25% at 85% 25%, rgba(255,255,255,0.25) 0%, transparent 60%);
    mix-blend-mode: soft-light;
  }
`;

const ReuseLogo = styled.div`
  position: absolute;
  left: 10%;
  top: 12%;
  font-weight: 900;
  font-size: 28px;
  color: #103b2b;
  letter-spacing: 0.5px;
  text-shadow: 0 4px 14px rgba(0,0,0,0.15);
  pointer-events: none;
`;

const RecycleGroup = styled.div`
  position: absolute;
  left: 50%;
  top: 52%;
  width: 58%;
  aspect-ratio: 1;
  transform: translate(-50%, -50%);
  filter: drop-shadow(0 10px 20px rgba(0,0,0,0.18));
  pointer-events: none;
`;
const spinCW = keyframes` to { transform: rotate(360deg); }`;

const RecycleSpinner = styled.div`
  position: absolute;
  inset: 0;
  transform-origin: 50% 50%;
  animation: ${spinCW} 8s linear infinite;
  will-change: transform;
  pointer-events: none;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const RecycleArrow = styled.div`
  position: absolute;
  left: 50%;
  top: 50%;
  width: 58%;
  height: 22%;
  border-radius: 12px;
  background: linear-gradient(135deg, #34d399 0%, #10b981 60%, #059669 100%);
  clip-path: polygon(
    8% 0%, 78% 0%, 100% 50%, 78% 100%, 8% 100%, 16% 72%,
    56% 72%, 62% 50%, 56% 28%, 16% 28%
  );
  opacity: 0.95;
`;

const EcoPill = styled.div`
  position: absolute;
  left: 5%;
  bottom: 20%;
  align-items: center;
  justify-content: center;
  padding: clamp(10px, 1.2vw, 5px) clamp(16px, 1.8vw, 10px);
  border-radius: 999px;
  background: #fffbe6;
  color: #0e3b2b;
  font-weight: 900;
  font-size: clamp(8px, 1vw, 24px);
  letter-spacing: -0.01em;
  box-shadow: 0 10px 22px rgba(0,0,0,0.14), inset 0 -2px 0 rgba(0,0,0,0.12);
  pointer-events: none;
`;

/* 공통 오버레이/텍스트 */
const Grain = styled.div`
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0.12;
  background-image:
    radial-gradient(#000 1px, transparent 1px),
    radial-gradient(#000 1px, transparent 1px);
  background-position: 0 0, 0.5rem 0.5rem;
  background-size: 1rem 1rem;
  mix-blend-mode: multiply;
  border-radius: inherit;
  z-index: 0;
`;

const BgOverlay = styled.div`
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to bottom,
    rgba(0,0,0,0.00) 0%,
    rgba(0,0,0,0.10) 40%,
    rgba(0,0,0,0.45) 72%,
    rgba(0,0,0,0.72) 100%
  );
  pointer-events: none;
  z-index: 2;
`;

const Info = styled.div`
  position: absolute;
  bottom: 0;
  width: 100%;
  padding: 16px 18px 20px;
  color: #fff;
  transform: translateY(38%);
  transition: transform 0.4s 0.15s cubic-bezier(0.215, 0.61, 0.355, 1);
  z-index: 3;
  h3 {
    margin: 0;
    font-weight: 800;
    text-shadow: rgba(0, 0, 0, 0.5) 0 10px 10px;
    line-height: 1.1;
  }
  p {
    margin: 8px 0 0;
    line-height: 1.45;
    opacity: 0.92;
    color: #797979;
  }
  ${Item}:hover & { transform: translateY(0); }
`;

