import styled, { keyframes, createGlobalStyle, css } from 'styled-components';
import * as React from 'react'
export type DropKey = 'none' | 'top' | 'left' | 'right';

/* 좌표 타입 정의 */
export interface ExpandPosition {
  x: number;
  y: number;
}
export const GlobalStyle = createGlobalStyle`
  *, *::after, *::before {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }
  
  
  body {
    min-height: 100vh;
    background-color: #c2dfff;
    font-family: "Source Sans Pro", sans-serif;
    color: #404040;
  }
  
  .fp-watermark {
    display: none !important;
  }
`;
const downlightPulse = keyframes`
  0%{opacity:.25} 50%{opacity:.5} 100%{opacity:.25}
`;

/* 스크린 페더 글로우 */
const screenGlow = keyframes`
  0%,100%{opacity:.85; filter:blur(10px)}
  50%{opacity:1; filter:blur(14px)}
`;

/* 프로젝터 빔 스윕 */
const beamSweep = keyframes`
  0%{ transform:translateY(-120%); opacity:0 }
  10%{ opacity:.4 }
  90%{ transform:translateY(92%); opacity:.25 }
  100%{ transform:translateY(120%); opacity:0 }
`;

/* 먼지 파티클 유영 */
const dustDrift = keyframes`
  0%{ transform: translate(0,0) scale(1); opacity:.15 }
  50%{ transform: translate(6%, -4%) scale(1.05); opacity:.35 }
  100%{ transform: translate(0,0) scale(1); opacity:.15 }
`;

/* 통로 라이트 스캔 */
const aisleScan = keyframes`
  0%{ background-position:0 0 }
  100%{ background-position:120px 0 }
`;

/* 하단 평론 티커 */
const tickerMove = keyframes`
  0% { transform: translateX(0); }
  100% { transform: translateX(-50%); }
`;

/* 라인 스캔 */
const scanline = keyframes`
  0% { background-position-y: 0; }
  100% { background-position-y: 4px; }
`;

const dropAnimation = keyframes`
  from { border-radius: 38% 62% 46% 54% / 46% 51% 49% 54%; }
  to   { border-radius: 50%; }
`;
const float = keyframes`
  0%   { transform: translateY(0); }
  50%  { transform: translateY(-20px); }
  100% { transform: translateY(0); }
`;
const appearUp = keyframes`
  from {
    transform: translateY(100px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
`;
const appearDown = keyframes`
  from {
    transform: translateY(0);
    opacity: 1;
  }
  to {
    transform: translateY(100px);
    opacity: 0;
  }
`;
const fadeOpacity = keyframes`
  from { opacity: 0.3; }
  to { opacity: 1; }
`;


const appearClear = keyframes`
  from {
    filter: blur(8px);
    opacity: 0;
  }
  to {
    filter: blur(0);
    opacity: 1;
  }
`;
const panGrid = keyframes`
  0%   { background-position: 0px 0px, 0px 0px; }
  100% { background-position: 200px 100px, 200px 100px; }
`;

/* 링 회전 */
const spin = keyframes`
  to { transform: rotate(360deg); }
`;

/* 스캐너 라인이 위→아래로 훑기 */
const sweepFull = keyframes`
  0%   { top: -22%; opacity: 0; }
  8%   { opacity: 0.65; }
  88%  { top: 82%;  opacity: 0.45; } /* 82% = (100% - height 22%) → 라인의 '윗변'이 카드 하단 직전 */
  100% { top: 100%; opacity: 0; }    /* 라인의 '아랫변'이 카드 하단을 통과하며 사라짐 */
`;

/* 라벨 살짝 글리치/깜빡임 */
const flicker = keyframes`
  0%, 97%, 100% { opacity: 1; filter: none; }
  20% { opacity: 0.95; }
  33% { opacity: 1; transform: translateY(-0.5px); }
  46% { opacity: 0.96; transform: translateX(0.5px); }
  72% { opacity: 1; }
  85% { opacity: 0.98; filter: hue-rotate(10deg) saturate(1.15); }
`;

export const Background = styled.section<{
  activeDrop?: DropKey;
  expandPosition?: ExpandPosition;
  initialPosition?: ExpandPosition;
}>`
  position: relative;
  overflow: hidden;
  width: 100%;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #c2dfff;

  /* radial expansion layer */
  &::before {
    content: '';
    position: absolute;
    width: 100000px;
    height: 100000px;
    background: #ffd700;
    border-radius: 50%;
    transform: translate(-50%, -50%) scale(0);
    transition: all 1s ease-out;
    top: ${({ expandPosition, initialPosition }) =>
      expandPosition
        ? `${expandPosition.y}px`
        : initialPosition
          ? `${initialPosition.y}px`
          : '50%'};
    left: ${({ expandPosition, initialPosition }) =>
      expandPosition
        ? `${expandPosition.x}px`
        : initialPosition
          ? `${initialPosition.x}px`
          : '50%'};
    z-index: 0;
  }
  ${({ expandPosition }) =>
    expandPosition &&
    css`
      &::before {
        transform: translate(-50%, -50%) scale(1);
      }
    `}
`;

/* Props 인터페이스 정의 */
export interface DropProps {
  /** 작게 렌더링할지 여부 */
  small?: boolean;
}

/* 4) Drop(물방울) 스타일 */
export const Drop = styled.div<DropProps>`
  /* 크기: small/normal 살짝 축소 */
  width: ${({ small }) => (small ? 'clamp(220px, 15vw, 380px)' : 'clamp(340px, 24vw, 580px)')};
  height: ${({ small }) => (small ? 'clamp(220px, 15vw, 380px)' : 'clamp(340px, 24vw, 580px)')};

  position: relative;
  opacity: 0.3;
  box-shadow:
    inset 18px 18px 18px rgba(0, 0, 0, 0.1),
    20px 28px 18px rgba(0, 0, 0, 0.1),
    20px 26px 26px rgba(0, 0, 0, 0.1),
    inset -18px -18px 22px rgba(255, 255, 255, 0.8);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;

  padding: clamp(0.8rem, 3.5vw, 3.5rem);
  text-align: center;
  overflow: hidden;

  transition: transform 0.5s ease-in-out, box-shadow 0.5s ease-in-out;
  filter: blur(8px);
  animation: ${appearClear} 0.6s ease-out both, ${dropAnimation} 2s infinite alternate ease-in-out;

  border-radius: 38% 62% 46% 54% / 46% 51% 49% 54%;

  img {
    width: clamp(22px, 2.2vw, 46px);
    height: clamp(22px, 2.2vw, 46px);
    object-fit: contain;
  }

  h2 {
    font-size: clamp(26px, 3.2vw, 68px);
    margin: 0;
  }

  p {
    font-size: clamp(8px, 0.9vw, 22px);
    font-weight: bold;
    color: rgb(148 147 147);
    margin-top: 0.5rem;
  }

  &:active img,
  &:active svg {
    transform: scale(1.2);
  }

  &::before,
  &::after {
    transition: opacity 0.3s ease-in-out 0.1s;
  }

  &::before {
    content: "";
    position: absolute;
    top: clamp(28px, 2.8vw, 55px);
    left: clamp(36px, 3.8vw, 85px);
    width: clamp(12px, 1.6vw, 32px);
    height: clamp(12px, 1.6vw, 32px);
    background: #fff;
    border-radius: 50%;
    opacity: 0.7;
  }

  &::after {
    content: "";
    position: absolute;
    top: clamp(55px, 4.2vw, 100px);
    left: clamp(50px, 4.6vw, 110px);
    width: clamp(6px, 0.8vw, 14px);
    height: clamp(6px, 0.8vw, 14px);
    background: #fff;
    border-radius: 50%;
    opacity: 0.7;
  }
`;


export const BanditWrap = styled.div`
  position: absolute;
  inset: 0;
  z-index: 1;
  border-radius: inherit;
  overflow: hidden;
  pointer-events: none;

  /* 딥 퍼플 → 블루 그라디언트 베이스 */
  background: radial-gradient(120% 90% at 20% 10%, #2b1a47 0%, #1a1a4a 40%, #0b1633 100%);
`;

/* 네온 그리드(두 격자 레이어를 겹쳐 살짝 이동) */
export const BanditGrid = styled.div`
  position: absolute;
  inset: -20%;
  z-index: 0;
  opacity: 0.4;
  background-image:
    linear-gradient(rgba(64, 224, 255, 0.18) 1px, transparent 1px),
    linear-gradient(90deg, rgba(64, 224, 255, 0.18) 1px, transparent 1px);
  background-size: 40px 40px, 40px 40px;
  animation: ${panGrid} 18s linear infinite;
  mix-blend-mode: screen;
`;

/* 중앙 콘텐츠를 담는 레이어(패럴랙스용 transform 부여 대상) */
export const BanditCenter = styled.div`
  position: absolute;
  inset: 0;
  z-index: 2;
  display: grid;
  place-items: center;
`;

/* 회전하는 네온 링 2개 */
export const BanditRing = styled.div<{ size?: number; thickness?: number; hue?: string }>`
  position: absolute;
  width: ${({ size = 68 }) => `${size}%`};
  aspect-ratio: 1;
  border-radius: 50%;
  box-shadow: 0 0 32px rgba(80, 240, 255, 0.25) inset, 0 0 48px rgba(80, 240, 255, 0.15);
  border: ${({ thickness = 2 }) => `${thickness}px`} solid
    ${({ hue = 'rgba(80, 240, 255, 0.85)' }) => hue};
  filter: drop-shadow(0 6px 24px rgba(80, 240, 255, 0.25));
  animation: ${spin} 12s linear infinite;
  &:nth-child(2) {
    width: ${({ size = 68 }) => `${size * 0.78}%`};
    border-color: rgba(168, 85, 247, 0.85);
    animation-duration: 18s;
    animation-direction: reverse;
    transform: rotate(12deg);
  }
`;

/* 중앙 로고/칩 */
export const BanditCore = styled.div`
  position: relative;
  width: 42%;
  aspect-ratio: 1;
  border-radius: 18%;
  background:
    radial-gradient(60% 60% at 50% 50%, rgba(58, 199, 255, 0.35) 0%, rgba(0,0,0,0) 80%),
    linear-gradient(135deg, rgba(99, 102, 241, 0.6), rgba(59, 130, 246, 0.6));
  box-shadow:
    inset 0 0 28px rgba(0, 255, 255, 0.25),
    0 12px 30px rgba(0, 0, 0, 0.35);
  border: 1px solid rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(2px);
  display: grid;
  place-items: center;
`;

/* 중앙 라벨: BAND:IT */
export const BanditLabel = styled.div`
  position: relative;
  z-index: 3;
  font-weight: 900;
  letter-spacing: 0.05em;
  font-size: clamp(16px, 2.4vw, 36px);
  color: #e6f7ff;
  text-shadow:
    0 0 14px rgba(80, 240, 255, 0.55),
    0 0 28px rgba(168, 85, 247, 0.45);
  animation: ${flicker} 4.5s ease-in-out infinite;
`;

/* 스캐닝 라인 */
export const BanditScanLine = styled.div`
  position: absolute;
  left: 6%;
  right: 6%;
  /* 기존: top: 0; → 애니메이션에서 제어하므로 초기값은 신경 X */
  height: 22%;
  border-radius: 12px;
  background: linear-gradient(
    to bottom,
    rgba(168, 85, 247, 0.0) 0%,
    rgba(80, 240, 255, 0.55) 40%,
    rgba(80, 240, 255, 0.55) 60%,
    rgba(168, 85, 247, 0.0) 100%
  );
  filter: blur(0.6px);
  box-shadow: 0 12px 24px rgba(80, 240, 255, 0.25);
  animation: ${sweepFull} 3.6s cubic-bezier(.22,.61,.36,1) infinite;
  mix-blend-mode: screen;
  pointer-events: none;
  z-index: 2; /* Info(3) 아래에서 흐르게 할지, 위로 올릴지 필요에 따라 4로 조정 가능 */
`;

/* 아주 미세한 필름 노이즈 */
export const BanditNoise = styled.div`
  position: absolute;
  inset: 0;
  z-index: 3;
  pointer-events: none;
  opacity: 0.08;
  background-image:
    radial-gradient(#fff 1px, transparent 1px),
    radial-gradient(#fff 1px, transparent 1px);
  background-position: 0 0, 0.5rem 0.5rem;
  background-size: 1rem 1rem;
  mix-blend-mode: screen;
`;
export const MovieWrap = styled.div`
  position:absolute; inset:0; z-index:1;
  border-radius:inherit; overflow:hidden; pointer-events:none;
  background: radial-gradient(120% 100% at 50% 15%, #060b14 0%, #050a13 55%, #04070e 100%);
`;

/* 좌우 커튼 */
export const Curtains = styled.div`
  position:absolute; inset:0; z-index:2; pointer-events:none;
  &::before, &::after{
    content:""; position:absolute; top:0; width:18%; height:100%;
    background:
      repeating-linear-gradient(90deg, rgba(120,16,40,.9) 0 6px, rgba(88,10,28,.92) 6px 12px);
    box-shadow: inset -30px 0 60px rgba(0,0,0,.6);
  }
  &::before{ left:0; border-top-left-radius:inherit; border-bottom-left-radius:inherit; }
  &::after{ right:0; border-top-right-radius:inherit; border-bottom-right-radius:inherit; }
`;

/* 무대 스크린(정면) */
export const Screen = styled.div`
  position:absolute; left:14%; right:14%; top:12%; bottom:36%;
  background:#0b101a;
  border-radius:12px;
  box-shadow: inset 0 0 0 2px rgba(255,255,255,.06), 0 30px 60px rgba(0,0,0,.5);
  overflow:hidden;
`;

/* 상영 중 화면의 페더 라이트 */
export const ScreenFeather = styled.div`
  position:absolute; inset:2% 2% 2% 2%; border-radius:10px;
  background: radial-gradient(60% 70% at 50% 40%, rgba(210,230,255,.18), rgba(0,0,0,0));
  animation:${screenGlow} 6s ease-in-out infinite;
  mix-blend-mode: screen;
`;

/* 프로젝터(뒤 상단) + 빔 */
export const Projector = styled.div`
  position:absolute; left:50%; top:2%;
  width:14px; height:14px; border-radius:50%;
  transform:translateX(-50%);
  background: radial-gradient(circle, #bcd7ff 0%, #6aa2ff 60%, #1b2b4a 100%);
  box-shadow: 0 0 24px rgba(140,180,255,.55);
  z-index:3;
`;
export const ProjectorBeam = styled.div`
  position:absolute; left:18%; right:18%; top:0; height:38%;
  border-radius:12px;
  background: linear-gradient(to bottom,
    rgba(255,255,255,0) 0%,
    rgba(120,165,255,.28) 45%,
    rgba(120,165,255,.28) 55%,
    rgba(255,255,255,0) 100%);
  filter:blur(.8px); mix-blend-mode:screen;
  animation:${beamSweep} 5.2s cubic-bezier(.22,.61,.36,1) infinite;
  z-index:2;
`;

/* 공중의 먼지(프로젝터 빔 속) */
export const Dust = styled.div`
  position:absolute; inset:0; z-index:2; pointer-events:none;
  background-image:
    radial-gradient(#ffffff 1px, transparent 1.2px),
    radial-gradient(#cfe0ff .8px, transparent 1.2px);
  background-size: 20px 18px, 18px 16px;
  background-position: 0 0, 9px 9px;
  opacity:.22; mix-blend-mode:screen;
  animation:${dustDrift} 10s ease-in-out infinite;
`;

/* 객석(여러 열 실루엣) */
export const AudienceRows = styled.div`
  position:absolute; left:0; right:0; bottom:0; height:36%;
  z-index:3; pointer-events:none;
  background:
    radial-gradient(140% 70% at 50% 120%, rgba(0,0,0,.95) 0%, rgba(0,0,0,.7) 45%, rgba(0,0,0,0) 70%),
    repeating-linear-gradient(
      to top,
      rgba(0,0,0,.75) 0 24px,
      rgba(0,0,0,.55) 24px 48px
    );
  mask-image: linear-gradient(to top, #000 55%, transparent 100%);
`;

/* 통로 라이트(좌/우 바닥) */
export const AisleLights = styled.div`
  position:absolute; left:0; right:0; bottom:22%;
  height:8px; z-index:4; pointer-events:none;
  &::before, &::after{
    content:""; position:absolute; width:26%; height:100%;
    background:
      repeating-linear-gradient(90deg, rgba(255,236,170,.85) 0 18px, rgba(255,236,170,0) 18px 36px);
    filter: drop-shadow(0 0 8px rgba(255,236,170,.55));
    animation:${aisleScan} 3s linear infinite;
  }
  &::before{ left:10%; }
  &::after{ right:10%; }
`;

/* 천장 다운라이트 */
export const Ceiling = styled.div`
  position:absolute; left:12%; right:12%; top:8%; height:24px; z-index:3;
  background:
    radial-gradient(circle at 10% 50%, rgba(255,255,255,.6) 0 2px, transparent 8px),
    radial-gradient(circle at 30% 50%, rgba(255,255,255,.6) 0 2px, transparent 8px),
    radial-gradient(circle at 50% 50%, rgba(255,255,255,.6) 0 2px, transparent 8px),
    radial-gradient(circle at 70% 50%, rgba(255,255,255,.6) 0 2px, transparent 8px),
    radial-gradient(circle at 90% 50%, rgba(255,255,255,.6) 0 2px, transparent 8px);
  opacity:.35;
  animation:${downlightPulse} 4.5s ease-in-out infinite;
`;

/* 어두운 비네트 */
export const MovieVignette = styled.div`
  position:absolute; inset:-2%; z-index:5; border-radius:inherit; pointer-events:none;
  background: radial-gradient(120% 100% at 50% 40%,
    rgba(0,0,0,0) 0 55%, rgba(0,0,0,.4) 80%, rgba(0,0,0,.7) 100%);
  mix-blend-mode: multiply;
`;
export const ScreenTitle = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: clamp(20px, 3vw, 46px);
  font-weight: 900;
  color: #ffffff;
  text-shadow:
    0 0 18px rgba(124,205,255,.45),
    0 0 36px rgba(167,139,250,.35);
  letter-spacing: 0.02em;
  z-index: 2;
`;