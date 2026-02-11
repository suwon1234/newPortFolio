import React, { useEffect, useCallback, useState } from "react";
import styled, { keyframes, css } from "styled-components";
import DrawText from "./DrawText.tsx";

type IntroOverlayProps = {
  onDone: () => void;
  oncePerSession?: boolean;
  accent?: string;
  durationMs?: number; // 기본 3000
};

const outFade = keyframes`
  0%   { opacity: 1; transform: scale(1); filter: blur(0px); }
  100% { opacity: 0; transform: scale(.985); filter: blur(2px); }
`;

const wipeOut = keyframes`
  0%   { clip-path: inset(0% 0% 0% 0% round 0px); }
  100% { clip-path: inset(0% 0% 100% 0% round 0px); }
`;

const Backdrop = styled.div<{ closing?: boolean }>`
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: grid;
  place-items: center;
  cursor: pointer;
  background:
    radial-gradient(1200px 600px at 50% 60%, rgba(125,249,255,0.18), rgba(0,0,0,0.9) 60%),
    #000;

  .stack { display: grid; gap: 8px; text-align: center; }
  .hint  { margin-top: 14px; font-size: 12px; opacity: .65; }
  .skip  {
    position: absolute; right: 20px; bottom: 20px;
    padding: 10px 14px; border-radius: 999px;
    border: 1px solid #ffffff33; background: #ffffff14; color: #fff;
    font-weight: 700; cursor: pointer; backdrop-filter: blur(6px);
  }
  .skip:hover { background:#ffffff22; }

  ${({ closing }) =>
    closing &&
    css`
      animation: ${outFade} 520ms ease forwards;
      &::after{
        opacity: 1;
        animation: ${wipeOut} 520ms ease forwards;
      }
    `}

  &::after{
    content: '';
    position: absolute; inset: 0;
    background: linear-gradient(180deg, rgba(255,255,255,.05), transparent 30%, rgba(255,255,255,.06));
    opacity: 0; pointer-events: none;
  }
`;

const IntroOverlay: React.FC<IntroOverlayProps> = ({
  onDone,
  oncePerSession = true,
  accent = "#7df9ff",
  durationMs = 3000,
}) => {
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (!oncePerSession) return;
    if (sessionStorage.getItem("introDone") === "1") onDone();
  }, [oncePerSession, onDone]);

  useEffect(() => {
    const t = setTimeout(() => handleDone(), durationMs);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [durationMs]);

  const handleDone = useCallback(() => {
    if (closing) return;
    setClosing(true);
    setTimeout(() => {
      if (oncePerSession) sessionStorage.setItem("introDone", "1");
      onDone();
    }, 520);
  }, [closing, onDone, oncePerSession]);

  return (
    <Backdrop onClick={handleDone} role="dialog" aria-label="Intro" aria-modal="true" closing={closing}>
      <div className="stack" aria-live="polite">
        <DrawText wave index={0} color="#fff" barColor="#fff" forceStart style={{ fontSize: "clamp(32px, 6.5vw, 96px)" }}>
          Portfolio
        </DrawText>
        <DrawText wave index={1} small color="#fff" barColor={accent} forceStart style={{ fontSize: "clamp(18px, 2.2vw, 32px)" }}>
          Full Stack Developer
        </DrawText>
        <DrawText wave index={2} small color="#bcdfff" barColor={accent} forceStart style={{ fontSize: "clamp(16px, 1.6vw, 24px)" }}>
          React · TypeScript · Three.js
        </DrawText>
        <span className="hint">클릭하거나 잠시 기다리면 넘어갑니다</span>
      </div>

      <button className="skip" onClick={handleDone} aria-label="Skip intro">Skip</button>
    </Backdrop>
  );
};

export default IntroOverlay;
