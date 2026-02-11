import styled, { css, keyframes } from "styled-components";

/* ✅ 바닥(ground) 기준으로 튀기 */
export const bounceBall = keyframes`
  0%   { top: var(--ground); }
  100% { top: calc(var(--ground) - 90px); }
`;

/* 화면 오른쪽 끝에서 왼쪽 패널 중앙까지 이동 */
export const moveFromRightToLeft = keyframes`
  0%   { right: -50px; top: 10%; }
  100% { right: calc(69vw); top: 50%; }
`;

/* 바닥 그림자(작은 공용) */
export const bounceShadow = keyframes`
  0%   { transform: translateX(-50%) scaleX(1.10); opacity: 0.45; }
  40%  { transform: translateX(-50%) scaleX(0.80); opacity: 0.28; }
  100% { transform: translateX(-50%) scaleX(0.25); opacity: 0.12; }
`;

/* ✅ 힌트 등장 */
export const hintIn = keyframes`
  0%   { opacity: 0; transform: translate(-50%, 8px) scale(.96); }
  100% { opacity: 1; transform: translate(-50%, 0px) scale(1); }
`;

/* ✅ 화살표 흔들림 */
export const arrowNudge = keyframes`
  0%, 100% { transform: translate(-50%, 0px); }
  50%      { transform: translate(-50%, -4px); }
`;

/* ✅ 공 클릭 시 매우 크게 */
export const expandBall = keyframes`
  0%   { transform: translateX(-50%) scale(1); }
  60%  { transform: translateX(-50%) scale(28); }
  100% { transform: translateX(-50%) scale(25); }
`;

/* ✅ 공 내부 이미지 등장 */
export const imageIn = keyframes`
  0%   { opacity: 0; transform: scale(1.12); filter: blur(10px); }
  100% { opacity: 1; transform: scale(1); filter: blur(0); }
`;

/* ✅ 큰 원 그림자: “뒤에서 자연스럽게 퍼지는” 느낌 */
export const shadowBloom = keyframes`
  0%   { opacity: 0; transform: translate(-50%, -50%) scale(.92); filter: blur(10px); }
  60%  { opacity: 1; transform: translate(-50%, -50%) scale(1.02); filter: blur(22px); }
  100% { opacity: 1; transform: translate(-50%, -50%) scale(1); filter: blur(26px); }
`;

/** 바운스 래퍼 */
export const BounceWrap = styled.div`
  --ground: 50px;
  --ball: 20px;

  width: 200px;
  height: 140px;
  position: fixed;
  top: 40%;
  right: -50px;
  transform: translateY(-50%);
  z-index: 100;

  pointer-events: none;
  animation: ${moveFromRightToLeft} 2s ease-out forwards;
`;

/** 인터랙션 컨테이너 */
export const BounceInteractive = styled.div`
  position: absolute;
  inset: 0;
  pointer-events: auto;

  &:hover .bounce-ball {
    transform: translateX(-50%) scale(1.04);
  }

  &:hover .bounce-hint {
    opacity: 1;
  }
`;

/** ✅ 공(버튼) */
export const BounceBall = styled.button<{ color?: string; $expand?: boolean }>`
  --ground: 55px;

  width: var(--ball);
  height: var(--ball);
  position: absolute;
  left: 50%;
  top: var(--ground);
  transform-origin: 50% 50%;
  transform: translateX(-50%);
  border-radius: 50%;
  border: none;
  padding: 0;
  cursor: pointer;
  pointer-events: auto;
  overflow: hidden;

  background: ${({ color }) =>
    color ??
    `radial-gradient(70% 70% at 30% 30%, rgba(255,255,255,.85), rgba(255,255,255,.18) 55%, rgba(255,255,255,0) 100%),
     radial-gradient(90% 90% at 60% 60%, rgba(97,160,255,.55), rgba(97,160,255,.08) 70%, rgba(97,160,255,0) 100%),
     #5aa0ff`};

  animation: ${bounceBall} 0.55s ease 0s 4 alternate forwards;
  transition: transform .2s ease, box-shadow .2s ease;

  /* ✅ 작은 공일 때는 약한 깊이감만 */
  box-shadow:
    0 10px 26px rgba(0,0,0,.18);

  &.bounce-ball {}

  ${({ $expand }) =>
    $expand &&
    css`
      animation: ${expandBall} 520ms cubic-bezier(.2,.95,.2,1) forwards !important;
      z-index: 400;
      

      /*
        ✅ “자연스러운 큰 원 그림자” 핵심:
        - 가까운 진한 그림자(접촉)
        - 중간 퍼짐(볼륨)
        - 아주 넓은 아주 옅은(ambient)
        3겹을 겹치면 진짜처럼 보임
      */
      background-color: white;
      box-shadow:
        0 18px 55px rgba(0,0,0,.28),
        0 60px 180px rgba(0,0,0,.22),
        0 140px 420px rgba(0,0,0,.16);

      /* 살짝 떠있는 느낌(너무 과하면 지워) */
      transform: translateX(-50%) scale(20);
    `}
`;

/** ✅ 큰 원 “뒤에” 깔리는 소프트 블룸(추가 레이어) */
export const BallShadowBloom = styled.div<{ $show?: boolean }>`
  position: absolute;
  left: 50%;
  top: var(--ground);
  width: var(--ball);
  height: var(--ball);
  border-radius: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
  z-index: 350;
  opacity: 0;

  background: radial-gradient(
    circle at 50% 55%,
    rgba(0,0,0,.32) 0%,
    rgba(0,0,0,.18) 32%,
    rgba(0,0,0,0) 70%
  );

  ${({ $show }) =>
    $show &&
    css`
      opacity: 1;
      animation: ${shadowBloom} 520ms cubic-bezier(.2,.95,.2,1) forwards;
      /* 공이 커지는 만큼 블룸도 같이 커짐 */
      transform: translate(-50%, -50%) scale(20);
    `}
`;

/** ✅ 바닥 그림자: 작은 공일 때만, 큰 원일 때 숨김 */
export const BounceShadow = styled.div<{ $hide?: boolean }>`
  width: calc(var(--ball) * 0.80);
  height: 4px;
  position: absolute;
  left: 50%;
  top: calc(var(--ground) + var(--ball) + 2px);
  transform-origin: 50%;
  transform: translateX(-50%);
  border-radius: 50%;
  background-color: rgba(0, 0, 0, 0.6);
  filter: blur(1px);
  animation: ${bounceShadow} 0.55s ease 0s 4 alternate forwards;
  z-index: -1;

  opacity: ${({ $hide }) => ($hide ? 0 : 1)};
  transition: opacity .25s ease;
`;

/** 힌트 */
export const BounceHint = styled.div`
  position: absolute;
  left: 50%;
  top: calc(var(--ground) - 66px);
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;

  opacity: 0;
  animation: ${hintIn} .35s ease-out 2.5s forwards;

  &.bounce-hint {}

  .label {
    font-size: 12px;
    font-weight: 800;
    letter-spacing: -0.2px;
    padding: 8px 10px;
    border-radius: 999px;
    background: rgba(17, 17, 17, 0.92);
    color: #fff;
    box-shadow: 0 10px 24px rgba(0,0,0,.18);
    white-space: nowrap;
  }

  .arrow {
    width: 0;
    height: 0;
    border-left: 9px solid transparent;
    border-right: 9px solid transparent;
    border-top: 14px solid rgba(17, 17, 17, 0.92);
    filter: drop-shadow(0 8px 10px rgba(0,0,0,.16));
    animation: ${arrowNudge} 1.1s ease-in-out 2.1s infinite;
    margin-left: 15px;
  }
`;

/** ✅ 공 "안"에서 나타나는 프로필 이미지 */
export const BallImage = styled.div<{ $show?: boolean }>`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;

  opacity: 0;
  transform: scale(1.05);
  filter: blur(10px);

  ${({ $show }) =>
    $show &&
    css`
      animation: ${imageIn} 520ms ease-out 140ms forwards;
    `}

  /* 안쪽 이미지 */
  img {
    width: 100%;      /* 🔥 여기로 크기 조절 */
    height: 100%;
    border-radius: 50%;
    object-fit: cover;
    object-position: center 20%;
  }
`;

const S = {
  MainShell: styled.main`
    width: 100%;
    height: 100vh;
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    grid-template-rows: 1fr;
    overflow: visible;
  `,

  Left: styled.div`
    grid-column: 1 / span 3;
    background: #f6f7fb;
    border-right: 1px solid #e8eaf3;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    overflow: visible;
    z-index: 1;
  `,

  Right: styled.div`
    grid-column: 4 / span 3;
    background: #fbfcff;
    display: flex;
    align-items: center;
    justify-content: center;
  `,
};

export default S;
