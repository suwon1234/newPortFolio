import styled, { css, keyframes } from "styled-components";

/** 원본 SCSS와 동일한 키프레임 */
const intro = keyframes`
  0%   { left: 0%;   right: 100%; }
  50%  { left: 0%;   right: 0%;   }
  100% { left: 100%; right: 0%;   }
`;

const show = keyframes`
  0%, 50%        { color: transparent; }
  50.00001%,100% { color: var(--draw-fg, #000); }
`;

export type DrawProps = {
  /** 작게 */
  small?: boolean;
  /** 웨이브(라인 순서에 따라 0.25s 증가) */
  wave?: boolean;
  /** 애니메이션 시작 */
  start?: boolean;
  /** 개별 지연(초). 주면 wave보다 우선 */
  delaySec?: number;
  /** 웨이브 계산용 인덱스(0부터) */
  index?: number;
  /** 텍스트 색상(없으면 검정) */
  color?: string;
  /** 바 색상(없으면 검정) */
  barColor?: string;
  /** 애니메이션 총 지속시간(기본 2.5s) */
  durationSec?: number;
  /** 시작 전 기본 딜레이(기본 0.5s) */
  baseDelaySec?: number;
  /** 웨이브 증가 간격(기본 0.25s) */
  waveStepSec?: number;
};

function computeDelay({
  delaySec,
  wave,
  index = 0,
  baseDelaySec = 0.5,
  waveStepSec = 0.25,
}: Pick<DrawProps, "delaySec" | "wave" | "index" | "baseDelaySec" | "waveStepSec">) {
  if (typeof delaySec === "number") return Math.max(0, baseDelaySec + delaySec);
  if (wave) return Math.max(0, baseDelaySec + index * waveStepSec);
  return baseDelaySec;
}

/** 텍스트 드로우 애니메이션 블록 */
export const Draw = styled.div<DrawProps>`
  /* 커스텀 프로퍼티로 색/시간 주입 */
  --draw-fg: ${({ color }) => color ?? "#000"};
  --draw-bar: ${({ barColor }) => barColor ?? "#000"};
  --draw-duration: ${({ durationSec }) => (durationSec ?? 2.5)}s;
  --draw-delay: ${({ delaySec, wave, index, baseDelaySec, waveStepSec }) =>
    `${computeDelay({ delaySec, wave, index, baseDelaySec, waveStepSec })}s`};

  position: relative;
  padding: ${({ small }) => (small ? "2px 10px" : "3px 20px")};
  margin: 2px 0;
  color: transparent;
  font-size: ${({ small }) => (small ? "14px" : "32px")};
  font-family: 'Montserrat', system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif;

  /* 가로로 스와이프되는 바 */
  &::before {
    content: "";
    position: absolute;
    top: 0; bottom: 0;
    left: 0%; right: 100%;
    background-color: var(--draw-bar);
    border-radius: 2px;
    pointer-events: none;
  }

  /* start=true일 때 애니메이션 작동 */
  ${({ start }) =>
    start &&
    css`
      animation: ${show} var(--draw-duration) forwards;
      animation-delay: var(--draw-delay);
      &::before {
        animation: ${intro} var(--draw-duration) ease-in-out;
        animation-delay: var(--draw-delay);
      }
    `}
`;
