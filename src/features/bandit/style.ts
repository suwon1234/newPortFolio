// =============================================
// BanditStyle.ts — BAND:IT 느낌 UI + 모달 스타일
// =============================================
import styled, { keyframes } from "styled-components";
import { motion } from "framer-motion";

/* ===== Animations ===== */
export const fadeIn = keyframes`
  from { opacity: 0 } to { opacity: 1 }
`;
export const slideUp = keyframes`
  from { transform: translateY(24px); opacity: 0 }
  to   { transform: translateY(0);    opacity: 1 }
`;
export const pulse = keyframes`
  0%,100%{ transform: scale(1); opacity:.9 }
  50%    { transform: scale(1.06); opacity:1 }
`;
export const breathe = keyframes`
  0%{ transform: translateY(0) } 50%{ transform: translateY(-6px) } 100%{ transform: translateY(0) }
`;
export const slideInCenter = keyframes`
  from { transform: translate(-50%, -40%); opacity:.6 }
  to   { transform: translate(-50%, -50%); opacity:1 }
`;

/* ===== Theme ===== */
export const banditTheme = {
  bg: "#0a0b0f",
  text: "#f8fafc",
  sub: "#94a3b8",
  border: "rgba(255,255,255,.08)",
  border2: "rgba(255,255,255,.15)",
  surface: "rgba(15,18,26,.7)",
  surface2: "rgba(20,25,35,.85)",
  accent: "#a855f7",
  gradPrimary: "linear-gradient(135deg,#a855f7,#ec4899)",
  gradSecondary: "linear-gradient(135deg,#06b6d4,#3b82f6)",
} as const;

/* ===== Page / Center Stage ===== */
export const Page = styled.div`
  min-height: 100vh;
  color: ${banditTheme.text};
  background:
    radial-gradient(ellipse at 20% -10%, rgba(168,85,247,.18), transparent 55%),
    radial-gradient(ellipse at 80% 110%, rgba(59,130,246,.12), transparent 45%),
    ${banditTheme.bg};
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  position: relative;
  overflow-x: hidden;
`;

export const Stage = styled.section`
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 48px 20px;
`;

export const StageInner = styled(motion.div)`
  width: min(1040px, 92vw);
  background: ${banditTheme.surface};
  border: 1px solid ${banditTheme.border};
  border-radius: 28px;
  padding: clamp(28px, 4vw, 48px);
  position: relative;
  overflow: hidden;
  backdrop-filter: blur(16px);
`;

/* orbit dots */
export const OrbitLayer = styled.div`
  pointer-events: none;
  position: absolute; inset: -20%;
  filter: blur(2px);
  opacity: .6;
`;
export const Dot = styled(motion.div)`
  position: absolute;
  width: 10px; height: 10px; border-radius: 50%;
  background: radial-gradient(circle,#fff,rgba(255,255,255,.25) 40%, transparent 60%);
`;

/* wordmark + sub */
export const Wordmark = styled.h1`
  margin: 0;
  text-align: center;
  font-size: clamp(56px, 9vw, 96px);
  font-weight: 900;
  letter-spacing: .14em;
  background: ${banditTheme.gradPrimary};
  -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent;
  animation: ${pulse} 5s ease-in-out infinite;
`;
export const Subline = styled.p`
  margin: 12px 0 0;
  text-align: center;
  color: ${banditTheme.sub};
  font-size: clamp(14px, 1.8vw, 18px);
  animation: ${breathe} 6s ease-in-out infinite;
`;

/* equalizer */
export const EqWrap = styled.div`
  margin: 26px auto 8px;
  width: min(560px, 80vw);
  height: 72px;
  display: grid;
  grid-template-columns: repeat(24, 1fr);
  align-items: end;
  gap: 6px;
`;
export const EqBar = styled(motion.div)`
  width: 100%;
  background: ${banditTheme.gradSecondary};
  border-radius: 8px 8px 2px 2px;
  box-shadow: 0 6px 18px rgba(59,130,246,.25);
`;

/* actions */
export const Actions = styled.div`
  display: flex; justify-content: center; gap: 12px; margin-top: 22px; flex-wrap: wrap;
`;
export const PrimaryBtn = styled(motion.button)`
  appearance: none; border: none; cursor: pointer;
  padding: 14px 22px; border-radius: 14px; color: #fff; font-weight: 800;
  background: ${banditTheme.gradPrimary};
  box-shadow: 0 10px 28px rgba(168,85,247,.35);
`;
export const GhostBtn = styled(motion.button)`
  appearance: none; border: 1px solid ${banditTheme.border2}; cursor: pointer;
  padding: 12px 18px; border-radius: 12px; color: ${banditTheme.text}; font-weight: 700;
  background: ${banditTheme.surface2}; backdrop-filter: blur(8px);
`;

/* footer */
export const Footer = styled.footer`
  text-align: center; padding: 28px 16px; color: ${banditTheme.sub};
  border-top: 1px solid ${banditTheme.border};
  background: rgba(10,11,15,.6);
`;

/* ======= Demo Modal (로고 생성 데모) ======= */
export const DemoBackdrop = styled(motion.div)`
  position: fixed; inset: 0; background: rgba(0,0,0,.7);
  backdrop-filter: blur(12px); z-index: 1000;
`;
export const DemoCenter = styled.div`
  position: fixed; inset: 0; display: grid; place-items: center; padding: 20px; z-index: 1001;
`;
export const DemoSheet = styled(motion.section)`
  width: min(900px, 95vw); max-height: 90vh; overflow: hidden; position: relative;
  background: linear-gradient(135deg, rgba(15,18,26,.95), rgba(168,85,247,.08));
  border: 1px solid ${banditTheme.border2}; border-radius: 24px; padding: 28px;
  box-shadow: 0 50px 100px rgba(0,0,0,.55), inset 0 1px 0 rgba(255,255,255,.08);
  color: ${banditTheme.text};
`;
export const DemoHead = styled.div`
  display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px;
`;
export const Close = styled(motion.button)`
  width: 40px; height: 40px; border-radius: 12px; cursor: pointer; font-size: 18px;
  border: 1px solid ${banditTheme.border}; background: rgba(255,255,255,.1); color: ${banditTheme.text};
  display: flex; align-items: center; justify-content: center;
`;
export const Progress = styled.div`
  height: 8px; border-radius: 12px; overflow: hidden; margin-bottom: 20px;
  background: rgba(255,255,255,.1); border: 1px solid ${banditTheme.border};
`;
export const Fill = styled(motion.div)`
  height: 100%; background: ${banditTheme.gradPrimary}; border-radius: 12px; position: relative; overflow: hidden;
`;
export const Shine = styled(motion.div)`
  position: absolute; inset: 0; width: 50%; background: linear-gradient(90deg,transparent,rgba(255,255,255,.35),transparent);
`;

/* demo content */
export const SectionTitle = styled.h3`
  margin: 0 0 10px; font-size: 18px; font-weight: 800; display: flex; align-items: center; gap: 10px;
`;
export const CodeBox = styled.div`
  background: rgba(0,0,0,.35);
  border: 1px solid ${banditTheme.border};
  border-radius: 16px; padding: 20px; min-height: 180px; position: relative; overflow: hidden;
  font-family: ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;
  font-size: 15px; line-height: 1.75; color: #e2e8f0;
`;
export const KeywordWrap = styled.div` display: flex; flex-wrap: wrap; gap: 10px; `;
export const KeywordPill = styled(motion.div)`
  padding: 10px 16px; border-radius: 18px; color: #fff; font-weight: 800; font-size: 13px; cursor: pointer;
  background: ${banditTheme.gradPrimary}; box-shadow: 0 8px 24px rgba(168,85,247,.35);
`;
export const LogoStage = styled(motion.div)`
  background: linear-gradient(135deg, rgba(168,85,247,.12), rgba(59,130,246,.12));
  border: 2px dashed ${banditTheme.accent}; border-radius: 18px; padding: 32px; text-align: center; margin-bottom: 16px;
  position: relative; overflow: hidden;
`;
export const LogoText = styled(motion.div)`
  font-size: clamp(36px, 8vw, 64px); font-weight: 900;
  background: ${banditTheme.gradPrimary}; -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent;
  margin-bottom: 12px; letter-spacing: .06em; position: relative; z-index: 1;
`;
export const LogoHint = styled(motion.div)` color: ${banditTheme.sub}; font-size: 13px; font-weight: 700; `;

/* ======= Detail Sheet (네가 준 스타일 그대로) ======= */
export const ModalBackdrop = styled.div`
  position: fixed; inset: 0; z-index: 100;
  background: rgba(6,12,24,.55); backdrop-filter: blur(6px);
  animation: ${fadeIn} .18s ease-out both;
`;

export const ModalSheet = styled.section`
  position: fixed; z-index: 400;
  left: 50%; top: 50%;
  transform: translate(-50%, -50%);          /* ✅ 항상 정중앙 */
  width: min(980px, 94vw);
  height: min(90dvh, 1100px);
  display: grid; grid-template-rows: auto 1fr;
  border-radius: 18px;
  background: rgba(255,255,255,.96);
  border: 1px solid rgba(255,255,255,.7);
  box-shadow: 0 30px 80px rgba(0,0,0,.35);
  overflow: hidden;
  animation: ${slideInCenter} .22s cubic-bezier(.2,.8,.2,1) both;

  /* 내부 스크롤 */
  & > *:last-child { min-height: 0; overflow: auto; }
`;

export const ModalHeader = styled.header`
  display: flex; align-items: center; gap: 12px;
  padding: 16px 18px;
  background: rgba(255,255,255,.75);
  border-bottom: 1px solid rgba(0,0,0,.06);

  h3 { margin: 0; font-weight: 900; letter-spacing: -.02em; color: #0b1430; }
  .spacer { flex: 1; }

  button {
    appearance: none; border: 1px solid rgba(0,0,0,.12);
    background: #0b1430; color: #fff; font-weight: 800;
    padding: 8px 12px; border-radius: 10px; cursor: pointer;
  }
`;

export const ModalBody = styled.div`
  overflow: auto;
  padding: 18px 20px 24px;
  /* 본문 기본 텍스트 컬러는 유지해도 p/li는 아래에서 강제 */
  color: #0b1430;

  section + section { margin-top: 18px; }
  h4 { margin: 0 0 8px; font-size: 16px; font-weight: 900; letter-spacing: -.01em; color: #0b1430; }

  /* ✅ 요구사항: p, li를 검정으로 고정 */
  p  { margin: 0 0 10px; line-height: 1.65; color: #000; }
  ul { margin: 8px 0 0 18px; }
  li { margin: 4px 0; line-height: 1.55; color: #000; }

  b  { color: #0b1430; }
  code {
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
    background: rgba(0,0,0,.06);
    padding: 2px 6px;
    border-radius: 6px;
    color: #d22;
  }
`;