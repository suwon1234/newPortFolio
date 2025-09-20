// =============================================
// ReUseStyle.ts  (스타일 전용 - styled-components만)
// - 초고해상도(울트라와이드/4K+)에서 카테고리 바가 커지거나
//   리스트가 아래로 밀리는 현상 방지 패치 포함
// =============================================
import styled, { keyframes, css, createGlobalStyle } from "styled-components";

// ===== 색상/테마 =====
export const reuseTheme = {
  bg: "#0c0e10",       // 다크 배경
  card: "#111418",
  mint: "#8FDAB3",     // Re:Use 시그니처 민트
  mintSoft: "#8fdab31a",
  line: "#1b2026",
  text: "#e7f3ec",
  sub: "#a7c8b8",
  yello: "#F9D65B",
  danger: "#ff7a7a",
} as const;

// ===== 애니메이션 =====
export const fadeIn = keyframes`
  from { opacity: 0 } to { opacity: 1 }
`;
export const slideUp = keyframes`
  from { transform: translate(-50%, 10%); opacity: .6 }
  to   { transform: translate(-50%, 0);   opacity: 1 }
`;
const float = keyframes`
  0% { transform: translateY(0) }
  50% { transform: translateY(-8px) }
  100% { transform: translateY(0) }
`;
const glow = keyframes`
  0% { box-shadow: 0 0 0 rgba(143,218,179,0) }
  100% { box-shadow: 0 0 30px rgba(143,218,179,.25) }
`;

// ===== 글로벌 =====
export const GlobalReUse = createGlobalStyle`
  :root {
    --bg: ${reuseTheme.bg};
    --card: ${reuseTheme.card};
    --mint: ${reuseTheme.mint};
    --mintSoft: ${reuseTheme.mintSoft};
    --line: ${reuseTheme.line};
    --text: ${reuseTheme.text};
    --sub: ${reuseTheme.sub};
    --yello: ${reuseTheme.yello};
  }

  /* 이 페이지는 body를 block으로 고정해 상위 전역 CSS의 grid 레이아웃과 충돌 방지 */
  body {
    display: block;
    background: var(--bg);
    color: var(--text);
    line-height: 1.3;
    -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
  }

  /* 장식 레이어가 레이아웃을 밀지 않도록 흐름에서 제거 */
  .su-noise {
    position: fixed; inset: 0; z-index: 0; pointer-events: none;
  }
`;

// ===== 레이아웃 =====
export const Page = styled.div`
  min-height: 100dvh;
  display: grid;
  grid-template-rows: auto auto 1fr auto;
  align-content: start; /* 남는 세로 공간 있어도 위부터 채움 */
  align-items: start;   /* 각 row 위 정렬 */
`;

export const Header = styled.header`
  position: sticky; top: 0; z-index: 20;
  background: linear-gradient(180deg, rgba(12,14,16,0.9), rgba(12,14,16,0.6), transparent);
  backdrop-filter: blur(6px);
  border-bottom: 1px solid var(--line);
`;

export const HeaderBar = styled.div`
  display: grid; grid-template-columns: 180px 1fr 200px; gap: 12px;
  align-items: center; padding: 14px 20px; max-width: 1320px; margin: 0 auto;
`;

export const Logo = styled.button`
  display: inline-flex; align-items: center; gap: 10px;
  font-weight: 800; letter-spacing: -0.02em; font-size: clamp(18px, 2vw, 22px);
  color: var(--text); background: transparent; border: 0; cursor: pointer;
  .drop {
    width: 26px; height: 26px; border-radius: 8px 50% 50% 50%;
    background: var(--mint); transform: rotate(25deg);
    filter: drop-shadow(0 6px 18px rgba(143,218,179,.35));
  }
`;

export const SearchWrap = styled.div`
  display: grid; grid-template-columns: 1fr auto; gap: 10px;
`;

export const Input = styled.input`
  width: 100%; padding: 12px 14px; border-radius: 12px; border: 1px solid var(--line);
  background: #0f1317; color: var(--text); outline: none; font-size: 14px;
  &:focus { border-color: var(--mint); box-shadow: 0 0 0 3px var(--mintSoft); }
`;

export const Button = styled.button<{ $tone?: "primary" | "ghost" }>`
  padding: 10px 14px; border-radius: 12px; font-weight: 700; border: 1px solid var(--line);
  cursor: pointer; color: var(--text);
  ${({ $tone }) =>
    $tone === "primary"
      ? css`
          background: linear-gradient(180deg, #9BE0BF, #74CFA4);
          color: #0b1411; border-color: transparent; animation: ${glow} .9s ease-out both;
        `
      : css`background: #101519;`}
  &:hover { filter: brightness(1.03); }
`;

export const Toolbar = styled.div`
  display: flex; align-items: center; gap: 10px; justify-content: flex-end;
`;

export const Main = styled.main`
  max-width: 1320px; margin: 12px auto; padding: 0 20px 60px;
`;

export const Board = styled.div`
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 16px;
  align-content: start; /* 위 패킹 */
  align-items: start;   /* 아이템 위 정렬 */
`;

export const ListCol = styled.section`
  grid-column: 1 / span 8;
  align-self: start;
  @media (max-width: 1100px) { grid-column: 1 / -1; }
`;

export const SideCol = styled.aside`
  grid-column: 9 / -1;
  position: sticky; top: 84px;
  align-self: start;
  @media (max-width: 1100px) { grid-column: 1 / -1; position: relative; top: 0; }
`;

export const CardGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0,1fr));
  gap: 14px;
  align-content: start;  /* 위부터 촘촘히 */
  justify-content: start;
  @media (max-width: 1100px) { grid-template-columns: repeat(2, minmax(0,1fr)); }
  @media (max-width: 640px)  { grid-template-columns: 1fr; }
`;

export const Card = styled.article`
  background: var(--card); border: 1px solid var(--line); border-radius: 16px; overflow: hidden;
  display: grid; grid-template-rows: 180px auto;
  transition: transform .25s ease, box-shadow .25s ease;
  &:hover { transform: translateY(-3px); box-shadow: 0 20px 40px rgba(0,0,0,.35); }
`;

export const Thumb = styled.div<{ $src?: string }>`
  background: ${({ $src }) => $src
    ? `center/cover no-repeat url(${$src})`
    : "linear-gradient(135deg, #0f1518, #0b0f12)"};
  position: relative;
  &:after {
    content: ""; position: absolute; inset: 0;
    background: radial-gradient(80% 80% at 50% 30%, transparent, rgba(12,14,16,.65));
  }
`;

export const Info = styled.div`
  padding: 12px 12px 14px; display: grid; gap: 8px; align-content: start;
`;

export const Title = styled.h4`
  margin: 0; font-weight: 800; letter-spacing: -0.02em; font-size: clamp(14px, 1.6vw, 16px);
`;

export const Meta = styled.div`
  display: flex; align-items: center; gap: 10px; color: var(--sub); font-size: 12px;
`;

export const Price = styled.div`
  font-weight: 900; letter-spacing: -0.02em; font-size: 18px; color: var(--yello);
`;

export const Badge = styled.span<{ $tone?: "good" | "warn" | "mint" }>`
  padding: 4px 8px; border-radius: 10px; font-size: 11px; border: 1px solid var(--line);
  ${({ $tone }) => $tone === "good" && css`color:#0d1; background:#0d11; border-color:#0d15;`}
  ${({ $tone }) => $tone === "warn" && css`color:#fd9; background:#fd91; border-color:#fd95;`}
  ${({ $tone }) => $tone === "mint" && css`color:#0f241b; background:${reuseTheme.mint}; border-color:${reuseTheme.mint};`}
`;

export const FavBtn = styled.button<{ $active?: boolean }>`
  position: absolute; right: 10px; top: 10px; z-index: 1; border: 0; cursor: pointer;
  width: 36px; height: 36px; border-radius: 10px;
  background: ${({ $active }) => ($active ? reuseTheme.mint : "#101418")};
  color: ${({ $active }) => ($active ? "#0a1410" : reuseTheme.sub)};
  display: grid; place-items: center; box-shadow: 0 10px 22px rgba(0,0,0,.35);
`;

export const EmptySide = styled.div`
  border: 1px dashed var(--line); border-radius: 16px; padding: 16px; color: var(--sub);
`;

export const Panel = styled.div`
  background: var(--card); border: 1px solid var(--line); border-radius: 16px; padding: 16px; display: grid; gap: 12px;
`;

export const StickyPromo = styled.div`
  padding: 14px; border-radius: 16px;
  background: radial-gradient(100% 100% at 0% 0%, #0f1916, #0b1310);
  border: 1px solid #0f2a20; animation: ${float} 5s ease-in-out infinite;
`;

export const Footer = styled.footer`
  padding: 24px 20px; border-top: 1px solid var(--line); color: var(--sub);
`;

// ===== 카테고리/정렬 =====
export const Filters = styled.div`
  max-width: 1320px;
  margin: 18px auto 6px;
  padding: 0 20px;
  display: flex;
  gap: 8px;
  align-items: center;   /* 교차축 중앙 */
  height: 44px;          /* 높이 고정 → 초대형 화면에서도 늘어남 방지 */
  min-height: 44px;
  flex-wrap: nowrap;
  overflow: hidden;
  z-index: 1;

  @media (max-width: 640px) {
    flex-wrap: wrap;
    height: auto;
    min-height: 0;
    row-gap: 8px;
  }
`;

export const Chip = styled.button<{ $active?: boolean }>`
  flex: 0 0 auto;        /* 크기 고정 → 늘어남 방지 */
  display: inline-flex; align-items: center; justify-content: center;
  height: 36px;          /* 교차축 고정 */
  line-height: 1;        /* 폰트 라인으로 인한 세로 팽창 방지 */
  padding: 0 14px;
  border-radius: 999px; font-size: 12px; cursor: pointer;
  border: 1px solid ${({ $active }) => ($active ? "#8FDAB3" : "#1b2026")};
  color: ${({ $active }) => ($active ? "#0c0e10" : "#a7c8b8")};
  background: ${({ $active }) => ($active ? "#8FDAB3" : "#0e1317")};
  &:hover { border-color: #8FDAB3; }
`;

export const SortSelect = styled.select`
  flex: 0 0 auto;        /* 크기 고정 */
  appearance: none;
  display: inline-flex; align-items: center; justify-content: center;
  height: 36px;          /* 교차축 고정 */
  line-height: 1;        /* 세로 팽창 방지 */
  padding: 0 38px 0 14px;
  border-radius: 999px; font-size: 12px; cursor: pointer;
  border: 1px solid #1b2026; color: #a7c8b8; background: #0e1317;
  background-image: url("data:image/svg+xml,%3Csvg width='16' height='16' viewBox='0 0 20 20' fill='%238FDAB3' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M5 7l5 6 5-6H5z'/%3E%3C/svg%3E");
  background-repeat: no-repeat; background-position: right 12px center;
  &:hover { border-color: #8FDAB3; }
`;

// ===== 모달 =====
export const ModalBackdrop = styled.div`
  position: fixed; inset: 0; z-index: 100;
  background: rgba(6,12,24,.55); backdrop-filter: blur(6px);
  animation: ${fadeIn} .18s ease-out both;
`;

export const BackButton = styled.button`
  position: fixed; top: 20px; left: 20px; z-index: 1000;
  appearance: none; border: 1px solid rgba(0,0,0,.12);
  background: rgba(255,255,255,.9); color: #0b1430; font-weight: 700;
  padding: 8px 12px; border-radius: 10px; cursor: pointer;
  &:hover { background: #fff; box-shadow: 0 4px 12px rgba(0,0,0,.15); }
`;

export const ModalSheet = styled.section`
  position: fixed; left: 50%; width: min(980px, 94vw); z-index: 400;
  border-radius: 18px; background: rgba(255,255,255,.96);
  border: 1px solid rgba(255,255,255,.7); box-shadow: 0 30px 80px rgba(0,0,0,.35);
  overflow: hidden; display: grid; grid-template-rows: auto 1fr;
  top: 0; height: 100dvh; transform: translateX(-50%);
  animation: ${slideUp} .22s cubic-bezier(.2,.8,.2,1) both;

  @media (min-width: 1024px) and (min-height: 800px) {
    top: 10%; height: 90dvh; max-height: 1100px; transform: translate(-50%, -50%);
  }
`;

export const ModalHeader = styled.header`
  display: flex; align-items: center; gap: 12px; padding: 16px 18px;
  background: rgba(255,255,255,.75); border-bottom: 1px solid rgba(0,0,0,.06);
  h3 { margin: 0; font-weight: 900; letter-spacing: -.02em; color: #0b1430; }
  .spacer { flex: 1; }
  button {
    appearance: none; border: 1px solid rgba(0,0,0,.12);
    background: #0b1430; color: #fff; font-weight: 800;
    padding: 8px 12px; border-radius: 10px; cursor: pointer;
  }
`;

export const ModalBody = styled.div`
  overflow: auto; padding: 18px 20px 24px; color: #0b1430;
  section + section { margin-top: 18px; }
  h4 { margin: 0 0 8px; font-size: 16px; font-weight: 900; letter-spacing: -.01em; color: #0b1430; }
  p  { margin: 0 0 10px; line-height: 1.65; }
  ul { margin: 8px 0 0 18px; }
  li { margin: 4px 0; line-height: 1.55; }
  b  { color: #0b1430; }
  code {
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
    background: rgba(0,0,0,.06); padding: 2px 6px; border-radius: 6px; color: #d22;
  }
`;

/* 모달 내 텍스트를 강제로 검정색으로 보여야 할 때 사용 (중첩 사용 지양) */
export const BodyForceBlack = styled(ModalBody)`
  color: #111 !important;
  * { color: #111 !important; }
  code { background: #111; color: #fff; }
`;
