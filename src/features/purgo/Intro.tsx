// src/features/purgo/Intro.tsx
import React, { useEffect, useMemo, useState, useCallback } from "react";
import styled, { keyframes } from "styled-components";
import S from "./BeWater";
import { useNavigate, useSearchParams } from "react-router-dom";


/* ───────────────────────── 데코 위치값 ───────────────────────── */
const ripplePositions = [
  { top: "20%", left: "30%" },
  { top: "40%", left: "70%" },
  { top: "80%", left: "50%" },
  { top: "15%", left: "80%" },
  { top: "60%", left: "20%" },
  { top: "75%", left: "75%" },
  { top: "30%", left: "10%" },
  { top: "50%", left: "90%" },
];

const fishPositions = [
  { top: "110vh", left: "30vw" },
  { top: "50vh", left: "-5vw" },
  { top: "110vh", left: "70vw" },
];

/* ───────────────────────── Props ───────────────────────── */
interface IntroProps {
  active: boolean;
  /** MainPageContainer에서 내려주는 배경 프리셋/헥사값 */
  preset?: string;
}

/* ───────────────────────── Glass Overlay styles ───────────────────────── */
const Panel = styled.aside`
  position: absolute;
  right: clamp(12px, 3vw, 40px);
  top: clamp(12px, 6vh, 80px);
  width: min(520px, 92vw);
  padding: 18px 20px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.28);
  backdrop-filter: blur(12px) saturate(120%);
  color: #0b1430;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.25);
  pointer-events: auto;
  z-index: 50;
`;

const H4 = styled.h4`
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 8px;
  font-weight: 800;
  letter-spacing: -0.01em;
  font-size: clamp(16px, 2.2vw, 20px);
`;

const DetailButton = styled.button`
  margin-left: auto;
  appearance: none;
  border: 1px solid rgba(11, 20, 48, 0.25);
  background: rgba(255, 255, 255, 0.9);
  color: #0b1430;
  padding: 6px 10px;
  border-radius: 999px;
  font-weight: 800;
  font-size: 12px;
  letter-spacing: 0.02em;
  cursor: pointer;
  transition: all 0.2s ease;
  &:hover {
    background: #ffffff;
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.12);
  }
`;

const P = styled.p`
  margin: 6px 0 12px;
  opacity: 0.9;
  line-height: 1.5;
  font-size: clamp(13px, 2vw, 15px);
`;

const Row = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 10px;
`;

const Badge = styled.span`
  display: inline-block;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.02em;
  padding: 6px 10px;
  border-radius: 999px;
  background: rgba(6, 18, 34, 0.12);
  border: 1px solid rgba(6, 18, 34, 0.2);
  margin-left: 8px;
  color: #0b1430;
`;

const Code = styled.pre<{ $variant: "origin" | "safe" }>`
  margin: 0;
  padding: 12px 14px;
  border-radius: 12px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono",
    monospace;
  font-size: clamp(12px, 1.8vw, 13px);
  white-space: pre-wrap;
  line-height: 1.6;
  border: 1px solid
    ${({ $variant }) =>
      $variant === "origin" ? "rgba(6,18,34,.25)" : "rgba(6,18,34,.25)"};
  color: ${({ $variant }) => ($variant === "origin" ? "#eaf1ff" : "#0f3b2a")};
  background: ${({ $variant }) =>
    $variant === "origin"
      ? "rgba(6,18,34,.55)"
      : "linear-gradient(180deg, rgba(200,255,230,.75), rgba(230,255,245,.65))"};
  box-shadow: ${({ $variant }) =>
    $variant === "origin"
      ? "inset 0 1px 0 rgba(255,255,255,.06)"
      : "inset 0 1px 0 rgba(255,255,255,.5)"};
  transition: all 0.35s ease;
  animation: fadeIn 0.35s ease both;
  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(4px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;

const Tip = styled.small`
  display: block;
  margin-top: 8px;
  color: #264866;
  opacity: 0.85;
`;

/* ───────────────────────── 테마 ───────────────────────── */
type Theme = { bg: string; title: string; subtitle: string };

const THEMES: Record<string, Theme> = {
  purgo: { bg: "#C2DFFF", title: "#0B1430", subtitle: "#264866" },
  sunset: {
    bg: "linear-gradient(180deg,#ffb3a7 0%,#ffd59e 100%)",
    title: "#3b1d11",
    subtitle: "#7c2d12",
  },
  ocean: {
    bg: "linear-gradient(180deg,#a9d6ff 0%,#c2dfff 100%)",
    title: "#08223a",
    subtitle: "#0f3b63",
  },
  forest: {
    bg: "linear-gradient(180deg,#1b4637 0%,#0f2a22 100%)",
    title: "#e6fff5",
    subtitle: "#aaf0c8",
  },
  neon: {
    bg: "linear-gradient(180deg,#0b0b17 0%,#1a0033 100%)",
    title: "#36f9f6",
    subtitle: "#9d8cff",
  },
};

const alias: Record<string, string> = {
  석양: "sunset",
  바다: "ocean",
  숲: "forest",
  네온: "neon",
};

const resolveTheme = (raw?: string): Theme => {
  const key = (raw ?? "").trim().toLowerCase();
  if (!key) return THEMES.purgo;
  const mapped = alias[key] ?? key;
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(mapped)) {
    return { bg: mapped, title: "#0B1430", subtitle: "#264866" };
  }

  return THEMES[mapped] ?? THEMES.purgo;
};

/* ───────────────────────── 데모 데이터 ───────────────────────── */
const DEMO: { original: string; safe: string }[] = [
  { original: "꺼져", safe: "지금 대화는 여기까지 하자" },
  { original: "야 이 바보야", safe: "그렇게 하면 곤란해" },
  { original: "짜증나 죽겠네", safe: "지금 좀 힘들어" },
  { original: "헛소리하지마", safe: "다른 의견도 들어보자" },
  { original: "미쳤냐", safe: "그건 좀 무리야" },
];

/* ───────────────────────── 모달 (자세히 보기) ───────────────────────── */
const fadeIn = keyframes`
  from { opacity: 0 }
  to   { opacity: 1 }
`;
const slideUp = keyframes`
  from { transform: translate(-50%, calc(-50% + 16px)); opacity: .98; }
  to   { transform: translate(-50%, -50%); opacity: 1; }
`;

const ModalBackdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: 100;
  background: rgba(6, 12, 24, 0.55);
  backdrop-filter: blur(6px);
  animation: ${fadeIn} 0.18s ease-out both;
`;

const ModalSheet = styled.section`
  position: fixed;
  left: 50%;
  width: min(980px, 94vw);
  max-height: min(calc(100dvh - var(--bottom-bar-h, 120px) - 32px), 920px);
  z-index: 400;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.96);
  border: 1px solid rgba(255, 255, 255, 0.7);
  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.35);
  overflow: hidden;
  display: grid;
  grid-template-rows: auto 1fr;
  animation: ${slideUp} 0.22s cubic-bezier(.2,.8,.2,1) both;

  /* 기본: 작은 화면 → 상단 20% */
  top: 40%;
  transform: translateX(-50%);

  /* 데스크탑(충분히 큰 화면) → 정확히 중앙 50% */
  @media (min-width: 1024px) and (min-height: 800px) {
    top: 50%;
    transform: translate(-50%, -50%);
  }
`;
const ModalHeader = styled.header`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 18px;
  background: rgba(255, 255, 255, 0.75);
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
  h3 {
    margin: 0;
    font-weight: 900;
    letter-spacing: -0.02em;
    color: #0b1430;
  }
  .spacer {
    flex: 1;
  }
  button {
    appearance: none;
    border: 1px solid rgba(0, 0, 0, 0.12);
    background: #0b1430;
    color: #fff;
    font-weight: 800;
    padding: 8px 12px;
    border-radius: 10px;
    cursor: pointer;
  }
`;

const ModalBody = styled.div`
  overflow: auto;
  padding: 18px 20px 24px;
  color: #0b1430;

  section + section {
    margin-top: 18px;
    color : black
  }
  h4 {
    margin: 0 0 8px;
    font-size: 16px;
    font-weight: 900;
    letter-spacing: -0.01em;
    color : black
  }
  p {
    margin: 0 0 10px;
    line-height: 1.65;
    color : black
  }
  ul {
    margin: 8px 0 0 18px;
    color : black
  }
  li {
    margin: 4px 0;
    line-height: 1.55;
    color : black
  }
  b {
     color : black
  }
  code {
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono",
      monospace;
    background: rgba(0, 0, 0, 0.06);
    padding: 2px 6px;
    border-radius: 6px;
    color: red;
  }
`;

const Gallery = styled.div`
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
  margin-bottom: 12px;

  @media (min-width: 720px) {
    grid-template-columns: 1.3fr 1fr;
    & > :first-child {
      grid-row: span 2;
    }
  }
`;

const Shot = styled.figure`
  position: relative;
  margin: 0;
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid rgba(0, 0, 0, 0.08);
  background: #f6f7fb;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  figcaption {
    position: absolute;
    left: 10px;
    bottom: 10px;
    padding: 4px 8px;
    background: rgba(11, 20, 48, 0.75);
    color: #fff;
    border-radius: 8px;
    font-size: 12px;
    letter-spacing: 0.02em;
  }
`;

/* 갤러리 이미지 경로: public/assets 폴더에 파일 배치 */
const IMAGE_SOURCES = [
  { src: "/assets/메인페이지.png", cap: "메인 페이지" },
  { src: "/assets/물방울.png", cap: "서비스 소개 섹션" },
  { src: "/assets/물방울 (2).png", cap: "체험 섹션" },
];

/* ───────────────────────── 컴포넌트 ───────────────────────── */
const Intro: React.FC<IntroProps> = ({ active, preset }) => {
  const navigate = useNavigate();
  // ✅ 메인에서 내려준 preset으로만 배경을 바꾼다
  const [searchParams] = useSearchParams();
  const queryPreset = searchParams.get("preset") ?? preset;
  const theme = useMemo(() => resolveTheme(queryPreset), [queryPreset]);

  const [ripples, setRipples] = useState<
    { id: string; top: string; left: string }[]
  >([]);
  const [demoIndex, setDemoIndex] = useState(0);

  // 모달 열고/닫기
  const [openDetail, setOpenDetail] = useState(false);
  const open = useCallback(() => setOpenDetail(true), []);
  const close = useCallback(() => setOpenDetail(false), []);

  // ESC 닫기 + 바디 스크롤 잠금
  useEffect(() => {
    if (!openDetail) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [openDetail, close]);

  // 물결 스폰
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    const timeoutIds: Array<ReturnType<typeof setTimeout>> = [];

    const spawnRipples = () => {
      ripplePositions.forEach((pos, index) => {
        const timeoutId = setTimeout(() => {
          const id = `${Date.now()}-${index}`;
          setRipples((prev) => [...prev, { ...pos, id }]);

          const removeId = setTimeout(() => {
            setRipples((prev) => prev.filter((r) => r.id !== id));
          }, 4000);

          timeoutIds.push(removeId);
        }, index * 2000);

        timeoutIds.push(timeoutId);
      });
    };

    if (active) {
      spawnRipples();
      interval = setInterval(spawnRipples, 9000);
    }

    return () => {
      if (interval) clearInterval(interval);
      timeoutIds.forEach(clearTimeout);
      setRipples([]);
    };
  }, [active]);

  // 원문→순화 데모 자동 순환
  useEffect(() => {
    if (!active) return;
    const t = setInterval(() => {
      setDemoIndex((i) => (i + 1) % DEMO.length);
    }, 1800);
    return () => clearInterval(t);
  }, [active]);

  const pair = DEMO[demoIndex];

  return (
    <S.Container style={{ background: theme.bg }}>
      <S.Pond>
        <div className="fish-group">
          {fishPositions.map((pos, i) => (
            <S.Fish key={i} style={{ top: pos.top, left: pos.left }}>
              <S.Head />
              <S.Part />
              <S.Tail />
            </S.Fish>
          ))}
        </div>

        <div className="ripple-group">
          {ripples.map((r) => (
            <S.Ripple key={r.id} style={{ top: r.top, left: r.left }} />
          ))}
        </div>

        <S.Film />
      </S.Pond>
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

      {/* 중앙 타이포 */}
      <S.Quote>
        <figure>
          <blockquote>
            <S.Wave style={{ color: theme.title }}>Purgo</S.Wave>
            <br />
            <S.Wave className="oppo" style={{ color: theme.subtitle }}>
              비속어 탐지 순화 AI
            </S.Wave>
          </blockquote>
        </figure>
      </S.Quote>

      {/* 우상단 설명 + 데모 + 자세히 보기 */}
      <Panel aria-live="polite">
        <H4>
          원문이 부드럽게 바뀌는 방식
          <Badge>AI 순화</Badge>
          <DetailButton
            type="button"
            onClick={open}
            aria-haspopup="dialog"
            aria-expanded={openDetail}
            aria-controls="purgo-detail"
          >
            자세히 보기
          </DetailButton>
        </H4>
        <P>
          Purgo는 문맥을 이해해 공격적 표현을 <b>의도는 유지</b>하면서 부드러운
          표현으로 바꿉니다. 아래 예시는 자동 순환됩니다.
        </P>
        <Row>
          <div>
            <H4 style={{ marginBottom: 6 }}>원문 메시지</H4>
            <Code $variant="origin">{`{ "text": "${pair.original}" }`}</Code>
          </div>
          <div>
            <H4 style={{ marginBottom: 6 }}>
              순화된 메시지 <Badge>부정 감정 완화</Badge>
            </H4>
            <Code $variant="safe">{`{ "text": "${pair.safe}" }`}</Code>
          </div>
        </Row>
        <Tip>
          예시는 데모입니다. 실제 API는 길이 제한·금칙어 목록·정책 옵션을 지원합니다.
        </Tip>
      </Panel>

      {/* 모달 */}
      {openDetail && (
        <>
          <ModalBackdrop onClick={close} />
          <ModalSheet role="dialog" aria-modal="true" aria-label="프로젝트 상세" id="purgo-detail">
            <ModalHeader>
              <h3>Purgo 서비스 소개</h3>
              <div className="spacer" />
              <button onClick={close} aria-label="닫기">
                닫기 ✕
              </button>
            </ModalHeader>
            <ModalBody>
              {/* 갤러리 */}
              <Gallery>
                {IMAGE_SOURCES.map((img) => (
                  <Shot key={img.src}>
                    <img src={img.src} alt={img.cap} />
                    <figcaption>{img.cap}</figcaption>
                  </Shot>
                ))}
              </Gallery>

              {/* 텍스트 섹션 */}
              <section>
                <h4>프로젝트 개요</h4>
                <ul>
                  <li><b>프로젝트명:</b> Purgo</li>
                  <li><b>목표:</b> AI 기반 비속어 탐지·순화 API 랜딩/소개 페이지</li>
                </ul>
              </section>

              <section>
                <h4>담당 역할</h4>
                <ul>
                  <li>레이아웃 및 UI/UX 설계</li>
                  <li>React + styled-components 컴포넌트 구조</li>
                  <li>풀페이지 스크롤·물방울 인터랙션·차트/카운트업 애니메이션 구현</li>
                </ul>
              </section>

              <section>
                <h4>기간</h4>
                <p>2025-03-21 ~ 2025-06-05</p>
              </section>

              <section>
                <h4>사용 기술 스택</h4>
                <ul>
                  <li><b>프레임워크/라이브러리:</b> React, ReactFullpage</li>
                  <li><b>스타일링:</b> styled-components, CSS keyframes, TypeScript</li>
                  <li><b>애니메이션:</b> Fullpage 전환, 물방울 인터랙션, CountUp, Recharts</li>
                </ul>
              </section>

              <section>
                <h4>주요 구현 내용</h4>
                <ul>
                  <li><b>Fullpage 전환:</b> afterLoad로 활성 섹션 상태 관리</li>
                  <li><b>서비스 소개 인터랙션:</b> 아이콘 hover 시 물방울 확장·배경 전환</li>
                  <li><b>성능 시각화:</b> 바/도넛 차트에 지연 기반 애니메이션</li>
                  <li><b>카운트업 & 커브드 텍스트:</b> 탐지 버튼 시각 효과</li>
                </ul>
              </section>

              <section>
                <h4>어려웠던 점 & 해결</h4>
                <ul>
                  <li>화면 비율에 따른 UI 크기 변화 → <b>적절한 화면 비율을 찾음</b></li>
                  <li>많은 애니메이션 사용으로 인한 충돌 → <b>애니메이션이 겹치지 않도록 조정</b></li>
                  <li>정중/중립/간결 정책 충돌 → 옵션화로 정책 분리</li>
                  <li>애니메이션 성능/접근성 → <code>prefers-reduced-motion</code> 대응, 타이머 정리</li>
                </ul>
              </section>
            </ModalBody>
          </ModalSheet>
        </>
      )}

      {/* SVG 필터 */}
      <S.SvgFilters xmlns="http://www.w3.org/2000/svg">
        <defs>
          <filter id="goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="blur" />
            <feColorMatrix
              in="blur"
              type="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 19 -9"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </S.SvgFilters>

      <S.SvgFilters xmlns="http://www.w3.org/2000/svg">
        <filter id="displacementFilter" x="0" y="0" width="100%" height="100%">
          <feTurbulence
            id="sea-filter"
            type="turbulence"
            baseFrequency="0.02 0.05"
            numOctaves="3"
            seed="2"
            result="turbulence"
          />
          <feDisplacementMap
            in2="turbulence"
            in="SourceGraphic"
            scale="50"
            xChannelSelector="R"
            yChannelSelector="G"
          />
          <animate
            xlinkHref="#sea-filter"
            attributeName="baseFrequency"
            dur="60s"
            keyTimes="0;0.5;1"
            values="0.02 0.06;0.04 0.08;0.02 0.06"
            repeatCount="indefinite"
          />
        </filter>
      </S.SvgFilters>
    </S.Container>
  );
};

export default Intro;
