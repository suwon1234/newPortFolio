import React, { useEffect, useRef, useState } from "react";
import { Draw, DrawProps } from "../pages/style.ts";

type Props = DrawProps &
  React.HTMLAttributes<HTMLDivElement> & {
    children: React.ReactNode;
    inView?: boolean;
    forceStart?: boolean;
  };

const DrawText: React.FC<Props> = ({
  children,
  inView = true,
  forceStart,
  wave,
  index,
  small,
  delaySec,
  color,
  barColor,
  durationSec,
  baseDelaySec,
  waveStepSec,
  ...rest
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [started, setStarted] = useState<boolean>(!!forceStart);

  useEffect(() => {
    if (typeof forceStart === "boolean") setStarted(forceStart);
  }, [forceStart]);

  useEffect(() => {
    if (!inView || typeof forceStart === "boolean") return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setStarted(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [inView, forceStart]);

  return (
    <Draw
      ref={ref}
      start={started}
      wave={wave}
      index={index}
      small={small}
      delaySec={delaySec}
      color={color}
      barColor={barColor}
      durationSec={durationSec}
      baseDelaySec={baseDelaySec}
      waveStepSec={waveStepSec}
      aria-live="polite"
      {...rest}
    >
      {children}
    </Draw>
  );
};

export default DrawText;
