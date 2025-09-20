// src/features/showu/style.ts
import styled, {keyframes } from "styled-components";
const up = keyframes`
  0% { opacity:0; transform: translateY(8px); }
  100%{ opacity:1; transform: translateY(0); }
`;
const fade = keyframes`
  0% { opacity:0; } 100% { opacity:1; }
`;

/* ============= 공용 ============= */
export const Wrap = styled.div`
  position: relative;
  min-height: 100dvh;
  color: #111;
`;

/* 전역 배경 + 질감 */
export const FullBg = styled.div<{ $color: string }>`
  position: fixed;
  inset: 0;
  z-index: -2;
  background:
    radial-gradient(1200px 600px at 10% -10%, rgba(255,255,255,.65), transparent 60%),
    ${({ $color }) => $color};
`;
export const Noise = styled.div`
  position: fixed; inset: 0; z-index: -1; pointer-events: none;
  background-image: url("data:image/svg+xml;utf8, \
  <svg xmlns='http://www.w3.org/2000/svg' width='160' height='160' viewBox='0 0 160 160'>\
  <filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' /></filter>\
  <rect width='100%' height='100%' filter='url(%23n)' opacity='.03'/></svg>");
  background-size: 320px 320px;
`;
export const GradientHalo = styled.div`
  position: fixed; right: -120px; top: -120px; width: 520px; height: 520px; z-index: 0;
  filter: blur(40px);
  background: radial-gradient(circle at 50% 50%, rgba(255,255,255,.6), rgba(255,255,255,0) 60%);
  pointer-events: none;
`;

export const PagePadding = styled.div` height: 112px; `;

/* ============= 헤더 ============= */
export const Header = styled.header<{ bg: string; color: string }>`
  position: sticky; top: 0; z-index: 1000;
  color: ${({ color }) => color};
  background: ${({ bg }) => bg};
  backdrop-filter: blur(10px) saturate(120%);
  border-bottom: 1px solid rgba(255,255,255,.08);
`;
export const HeaderInner = styled.div`
  height: 72px;
  display: grid; grid-template-columns: 180px 1fr 320px;
  gap: 16px; align-items: center;
  padding: 0 clamp(16px, 4vw, 28px);
`;
export const Brand = styled.div<{ small?: boolean }>`
  font-weight: 900; letter-spacing: -0.02em;
  font-size: ${({ small }) => (small ? "20px" : "24px")};
  span{ opacity:.95; }
  em{ color:#111; background:#ffd84d; border-radius:8px; padding:0 6px; font-style:normal; }
`;
export const Search = styled.div`
  display: grid; grid-template-columns: 1fr 44px; gap: 8px;
  input{
    height: 44px; border-radius: 12px; padding: 0 14px;
    border: 1px solid rgba(255,255,255,.14);
    background: rgba(255,255,255,.1); color: #fff; outline: none;
    transition: box-shadow .2s ease, background .2s ease;
    &:focus{ background: rgba(255,255,255,.16); box-shadow: 0 0 0 3px rgba(255,216,77,.25); }
  }
  button{
    display:grid;place-items:center;
    border: 0; border-radius: 12px; cursor: pointer;
    background: rgba(255,255,255,.14); color:#fff;
    transition: transform .12s ease, background .2s ease;
    &:hover{ transform: translateY(-1px); background: rgba(255,255,255,.2); }
  }
`;
export const IconSearch = styled.span`
  width: 18px; height: 18px; display:block;
  mask: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"><path fill="white" d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16a6.471 6.471 0 0 0 4.23-1.57l.27.28v.79l5 4.99L20.49 19zM9.5 14A4.5 4.5 0 1 1 14 9.5 4.505 4.505 0 0 1 9.5 14"/></svg>') center / contain no-repeat;
  background:#fff;
`;
export const AccountArea = styled.nav`
  display:flex; align-items:center; gap: 14px; justify-self: end;
  .weak{ opacity:.7; }
`;
export const PillLink = styled.a`
  padding: 8px 12px; border-radius: 999px; font-weight: 800; color:#111; background:#ffd84d;
  box-shadow: 0 6px 18px rgba(0,0,0,.08);
`;
export const TextLink = styled.a` color:#fff; font-weight:600; `;
export const Divider = styled.span` width:1px;height:14px;background:rgba(255,255,255,.18); `;
export const Gnb = styled.div`
  height: 44px; display:flex; align-items:center; gap:16px;
  padding: 0 clamp(16px, 4vw, 28px) 12px;
  a{ color:#fff; opacity:.9; font-weight:600; }
  .hot{ color:#ffd84d; }
`;
export const Separator = styled.span` width:1px;height:12px;background:rgba(255,255,255,.14); `;

/* ============= 오른쪽 상단 요약 카드 ============= */
export const InfoDock = styled.aside`
  position: fixed; top: 96px; right: clamp(12px, 4vw, 28px); z-index: 20;
  width: min(420px, 40vw);
  background: rgba(255,255,255,.6);
  backdrop-filter: blur(12px) saturate(140%);
  border: 1px solid rgba(0,0,0,.06);
  border-radius: 18px; padding: 16px 16px 14px;
  box-shadow: 0 18px 40px rgba(0,0,0,.12);
  animation: slideIn .4s ease both;
  @keyframes slideIn{ from{ opacity:0; translate: 0 -8px; } to{ opacity:1; translate: 0 0; } }
`;
export const InfoTop = styled.div` display:flex; align-items:center; justify-content: space-between; `;
export const InfoKicker = styled.span` font-weight:900; font-size:12px; letter-spacing:.04em; text-transform:uppercase; color:#0f172a; `;
export const InfoPulse = styled.span`
  width: 8px; height: 8px; border-radius: 999px; background:#10b981; box-shadow: 0 0 0 0 rgba(16,185,129,.6);
  animation: pulse 1.6s ease infinite;
  @keyframes pulse{ 0%{ box-shadow:0 0 0 0 rgba(16,185,129,.6);} 100%{ box-shadow:0 0 0 12px rgba(16,185,129,0);} }
`;
export const InfoTitle = styled.h3` margin:8px 0 4px; font-weight:900; font-size:18px; color:#0b0b0b; `;
export const InfoDesc = styled.p` margin:0 0 10px; color:#111827; opacity:.9; line-height:1.5; `;
export const InfoActions = styled.div` display:flex; gap:10px; align-items:center; `;
export const SmallBadge = styled.span` font-size:12px; padding:6px 10px; border-radius:999px; background:#111; color:#ffd84d; font-weight:800; `;
export const SmallAction = styled.button`
  font-size:12px; padding:6px 10px; border-radius:10px; background:#111; color:#fff; border:0; cursor:pointer;
  transition: transform .12s ease, box-shadow .2s ease;
  &:hover{ transform: translateY(-1px); box-shadow: 0 8px 18px rgba(0,0,0,.12); }
`;

/* ============= 히어로 ============= */
export const Hero = styled.section<{ color?: string }>` color: ${({ color }) => color || "#111"}; `;
export const HeroInner = styled.div`
  max-width: 1200px; margin: 0 auto; padding: clamp(20px, 6vw, 44px);
  display: grid; grid-template-columns: 1.2fr 1fr; gap: 24px;
`;
export const HeroCopy = styled.div``;
export const Eyebrow = styled.div` font-weight:900; letter-spacing:.06em; text-transform:uppercase; color:#111; `;
export const H1 = styled.h1`
  margin: 8px 0 6px; line-height: 1.08;
  font-weight: 900; font-size: clamp(32px, 5vw, 56px);
  span{ display:block; }
`;
export const H1Accent = styled.span`
  display:block; background: linear-gradient(90deg,#111,#5b4a00); -webkit-background-clip:text; background-clip:text; color:transparent;
`;
export const Sub = styled.p` opacity:.9; font-weight:600; margin-bottom: 16px; `;
export const CTAGroup = styled.div` display:flex; gap:10px; `;
export const CTA = styled.button<{ ghost?: boolean }>`
  height:44px; padding:0 16px; border-radius:12px; font-weight:900; cursor:pointer; border:0;
  ${({ ghost }) => (ghost ? `background:rgba(0,0,0,.08); color:#111;` : `background:#111; color:#fff;`)};
  transition: transform .12s ease, box-shadow .2s ease;
  &:hover{ transform: translateY(-1px); box-shadow: 0 10px 20px rgba(0,0,0,.12); }
`;
export const TrustRow = styled.div` margin-top:12px; display:flex; align-items:center; gap:8px; opacity:.9; `;
export const TrustDot = styled.span` width:8px; height:8px; border-radius:999px; background:#10b981; `;
export const DeviceMock = styled.div` position:relative; display:grid; place-items:center; `;
export const ScreenGlow = styled.div`
  position:absolute; inset:auto -40px -40px -40px; height: 260px; border-radius: 24px;
  background: radial-gradient(70% 120% at 50% 0%, rgba(255,255,255,.7), rgba(255,255,255,0));
  filter: blur(14px);
`;
export const VideoMock = styled.div`
  width: min(520px, 40vw); aspect-ratio: 16/10; border-radius: 22px;
  background: linear-gradient(180deg, rgba(0,0,0,.35), rgba(0,0,0,.65)),
              url('https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=1600&auto=format') center/cover no-repeat;
  border: 1px solid rgba(0,0,0,.12);
  box-shadow: 0 18px 40px rgba(0,0,0,.25);
  position: relative; overflow: hidden;
`;
export const PlayBadge = styled.span`
  position:absolute; top:12px; left:12px; font-weight:900; font-size:12px; padding:6px 10px; border-radius:999px;
  background:#ffd84d; color:#111; box-shadow: 0 8px 18px rgba(0,0,0,.12);
`;
export const DeviceShadow = styled.div` width: 75%; height: 22px; border-radius: 999px; background: rgba(0,0,0,.2); filter: blur(10px); margin: 16px auto 0; `;

/* ============= 본문 섹션/추천/메타 ============= */
export const Section = styled.section<{ dark?: boolean }>`
  background: ${({ dark }) => (dark ? "rgba(0,0,0,.06)" : "transparent")};
`;
export const SectionInner = styled.div`
  max-width: 1200px; margin: 0 auto; padding: clamp(20px, 6vw, 44px);
  display: grid; grid-template-columns: 1.3fr 0.7fr; gap: 24px;
  @media (max-width: 960px){ grid-template-columns: 1fr; }
`;
export const VideoArea = styled.div`
  display: grid; grid-template-columns: 1fr; gap: 14px;
`;
export const Gradient = styled.div`
  position:absolute; inset:0; pointer-events:none;
  background: radial-gradient(70% 100% at 50% 0%, rgba(255,255,255,.16), rgba(255,255,255,0));
`;
export const VideoMeta = styled.div` display: grid; gap: 8px; `;
export const VideoTitle = styled.h3` margin:0; font-size: clamp(18px, 3vw, 24px); font-weight: 900; letter-spacing: -0.01em; `;
export const VideoDesc = styled.p` margin:0; opacity:.9; `;
export const MetaChips = styled.div` display:flex; flex-wrap:wrap; gap:8px; align-items:center; `;
export const Chip = styled.span`
  display:inline-block; padding:6px 10px; border-radius:999px; font-weight:700;
  background: rgba(0,0,0,.08);
`;
export const Button = styled.button<{ brand: string; ghost?: boolean }>`
  height: 40px; padding: 0 14px; border-radius: 12px; font-weight: 900; cursor: pointer; border: 0;
  ${({ ghost, brand }) =>
    ghost ? `background: transparent; color:${brand}; border:1px solid rgba(0,0,0,.14);`
          : `background:${brand}; color: #fff;`}
  transition: transform .12s ease, box-shadow .2s ease;
  &:hover{ transform: translateY(-1px); box-shadow: 0 10px 20px rgba(0,0,0,.12); }
`;

export const RecAside = styled.aside` display:grid; gap:10px; `;
export const RecCard = styled.div`
  display:grid; grid-template-columns: 96px 1fr auto; gap:12px; align-items:center;
  padding:10px; border-radius:14px; background: rgba(255,255,255,.5);
  backdrop-filter: blur(6px);
  border:1px solid rgba(0,0,0,.06);
`;
export const RecThumb = styled.div`
  width:96px; aspect-ratio:16/10; border-radius:10px;
  background: linear-gradient(180deg, rgba(0,0,0,.2), rgba(0,0,0,.5));
`;
export const RecInfo = styled.div`
  display:grid; gap:4px;
  strong{ font-weight:800; }
  span{ opacity:.8; font-size: 13px; }
`;
export const RecBadge = styled.span`
  padding:6px 10px; border-radius:999px; background:#111; color:#ffd84d; font-weight:800; font-size:12px;
`;

/* ============= 푸터 ============= */
export const Footer = styled.footer`
  border-top: 1px solid rgba(0,0,0,.08);
  background: rgba(255,255,255,.6);
  backdrop-filter: blur(8px);
`;
export const Max = styled.div` max-width: 1200px; margin: 0 auto; padding: clamp(20px, 6vw, 44px); `;
export const FooterRow = styled.div`
  display: grid; grid-template-columns: 1fr auto; gap: 24px; align-items: center;
`;
export const FooterCol = styled.div<{ right?: boolean }>`
  ${({ right }) => right ? "justify-self: end;" : "" }
  display: grid; gap: 8px; align-items: center;
`;

export const Muted = styled.p` color:#374151; opacity:.9; margin: 0; `;

/* ============= 모달 ============= */
export const Backdrop = styled.div`
  position: fixed; inset: 0;
  background: rgba(0,0,0,.45);
  z-index: 1001;
`;
export const CenterModal = styled.div`
  position: fixed; inset: 0;
  display: grid; place-items: center; z-index: 1002;
  & > div { max-width: 720px; }
`;
export const ModalHeader = styled.div`
  width: min(720px, 92vw);
  background: #0b0b0b;
  color: #fff;
  border-radius: 20px 20px 0 0;
  padding: 16px 18px;
  display:flex; align-items:center; justify-content: space-between;
  strong{ font-size:18px; }
  button{
    background: transparent; color:#fff; border:0; font-size:18px; cursor:pointer;
  }
`;
export const ModalBody = styled.div`
  width: min(720px, 92vw);
  background: rgba(255,255,255,.9);
  padding: 18px 18px 8px;
  border-left: 1px solid rgba(0,0,0,.08);
  border-right: 1px solid rgba(0,0,0,.08);
`;
export const ModalFooter = styled.div`
  width: min(720px, 92vw);
  background: #f8fafc;
  padding: 12px 18px 18px;
  border-radius: 0 0 20px 20px;
  display:flex; gap:10px; justify-content:flex-end;
`;
export const Primary = styled.button`
  height: 40px; padding: 0 14px; border-radius: 10px;
  background:#111; color:#fff; border:0; font-weight:800; cursor:pointer;
`;
export const Secondary = styled.button`
  height: 40px; padding: 0 14px; border-radius: 10px;
  background:#e5e7eb; color:#111; border:0; font-weight:700; cursor:pointer;
`;

/* 데모 코드 박스 */
export const ExampleBlock = styled.div` margin-bottom: 12px; `;
export const Kicker = styled.div` font-weight: 900; color:#0f172a; margin-bottom:6px; `;
export const CodeLine = styled.pre<{ light?: boolean }>`
  margin:0; padding: 12px 14px; border-radius: 12px;
  background: ${({ light }) => (light ? "rgba(0,0,0,.06)" : "#0f172a")};
  color: ${({ light }) => (light ? "#0f172a" : "#fff")};
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
  font-size: 13px; letter-spacing: .2px;
`;
export const Row = styled.div` display:flex; gap:8px; align-items:center; margin-bottom:8px; `;
export const BadgeSoft = styled.span`
  padding:6px 10px; border-radius:999px; font-weight:800;
  background:#111; color:#ffd84d; font-size:12px;
`;
export const FeatureGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
  @media (max-width: 980px){ grid-template-columns: 1fr; }
`;
export const FeatureCard = styled.div`
  border-radius: 16px;
  background: rgba(255,255,255,.72);
  border: 1px solid rgba(0,0,0,.08);
  padding: 18px;
  h4{ margin: 0 0 6px; font-size: 18px; font-weight: 900; letter-spacing: -.01em; }
  p{ margin: 0; color: #374151; }
`;




