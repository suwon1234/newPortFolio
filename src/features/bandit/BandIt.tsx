// =============================================
// BanditPage.tsx — BAND:IT 무드 → [자세히 보기] 시트 / [데모] 모달
// =============================================
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Page, Stage, StageInner, OrbitLayer, Dot,
  Wordmark, Subline, EqWrap, EqBar,
  Actions, PrimaryBtn, GhostBtn, Footer,
  /* demo modal */
  DemoBackdrop, DemoCenter, DemoSheet, DemoHead, Close, Progress, Fill, Shine,
  SectionTitle, CodeBox, KeywordWrap, KeywordPill, LogoStage, LogoText, LogoHint,
  /* detail sheet (given style) */
  ModalBackdrop, ModalSheet, ModalHeader, ModalBody,
  banditTheme,
} from "./style.ts";

/* ===== Preset helpers (MainPage의 preset 파라미터와 연동) ===== */
type PresetName = "ocean" | "sunset" | "neon" | "forest" | "galaxy";
const HEX_RE = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

const koToPreset = (t: string): PresetName => {
  const map: Record<string, PresetName> = {
    "석양": "sunset",
    "노을": "sunset",
    "바다": "ocean",
    "숲": "forest",
    "네온": "neon",
    "우주": "galaxy",
    "은하": "galaxy",
  };
  const low = t.toLowerCase();
  return (map[low] ?? (low as PresetName)) || "galaxy";
};

const PRESETS: Record<PresetName, { bgA: string; bgB: string; accent: string }> = {
  ocean:  { bgA: "#0b1536", bgB: "#0a3d5e", accent: "#7df9ff" },
  sunset: { bgA: "#170936", bgB: "#ff5b84", accent: "#ffd29b" },
  neon:   { bgA: "#070707", bgB: "#1a0033", accent: "#36f9f6" },
  forest: { bgA: "#06201a", bgB: "#1b4637", accent: "#9ff7c1" },
  galaxy: { bgA: "#04060f", bgB: "#180631", accent: "#8a7bff" },
};

/* ===== Demo data ===== */
const SAMPLE_LYRICS = ["파도가 부서진 밤하늘에", "너의 이름을 부르면", "빛으로 번지는 메아리"];
const SAMPLE_KEYWORDS = ["파도", "밤", "빛", "메아리"];
const SAMPLE_LOGO = "ECHO WAVE";
type Phase = 0 | 1 | 2;

const BanditPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  /* ===== preset → 배경 스타일 ===== */
  const [stageBg, setStageBg] = useState<string | undefined>(undefined);
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const raw = params.get("preset");
    if (!raw) {
      setStageBg(undefined);
      return;
    }

    let bgA: string;
    let bgB: string;

    if (HEX_RE.test(raw)) {
      // 헥사 컬러가 오면 같은 톤의 그라디언트로
      bgA = raw;
      bgB = "#090b1a";
    } else {
      const key = koToPreset(raw);
      const p = PRESETS[key] ?? PRESETS.galaxy;
      bgA = p.bgA;
      bgB = p.bgB;
    }
    // Stage에 인라인으로 배경을 덮어써서 즉시 반영
    setStageBg(`linear-gradient(135deg, ${bgA} 0%, ${bgB} 100%)`);
  }, [location.search]);

  /* ===== state: demo ===== */
  const [demoOpen, setDemoOpen] = useState(false);
  const [phase, setPhase] = useState<Phase>(0);
  const [typed, setTyped] = useState("");
  const timers = useRef<number[]>([]);
  const fullText = useMemo(() => SAMPLE_LYRICS.join("\n"), []);

  const clearTimers = () => { timers.current.forEach(id => window.clearTimeout(id)); timers.current = []; };
  const runTyping = useCallback(() => {
    setTyped("");
    const speed = 28;
    for (let i = 0; i <= fullText.length; i++) {
      const id = window.setTimeout(() => {
        setTyped(fullText.slice(0, i));
        if (i === fullText.length) {
          const next = window.setTimeout(() => setPhase(1), 550);
          timers.current.push(next);
        }
      }, i * speed);
      timers.current.push(id);
    }
  }, [fullText]);

  const openDemo = useCallback(() => { setDemoOpen(true); setPhase(0); }, []);
  const closeDemo = useCallback(() => { clearTimers(); setDemoOpen(false); setPhase(0); setTyped(""); }, []);
  const replayDemo = useCallback(() => { clearTimers(); setPhase(0); setTyped(""); const id = window.setTimeout(() => runTyping(), 60); timers.current.push(id); }, [runTyping]);
  useEffect(() => { if (!demoOpen) return; runTyping(); return clearTimers; }, [demoOpen, runTyping]);
  useEffect(() => { if (!demoOpen) return; if (phase === 1) { const id = window.setTimeout(() => setPhase(2), 1300); timers.current.push(id); } }, [demoOpen, phase]);

  const progress = phase === 0 ? 33 : phase === 1 ? 66 : 100;

  /* ===== state: details ===== */
  const [detailOpen, setDetailOpen] = useState(false);

  /* ===== equalizer heights ===== */
  const bars = useMemo(() => Array.from({ length: 24 }, (_, i) => i), []);
  const randH = () => Math.floor(20 + Math.random() * 72);

  return (
    
    <Page>
      <Stage style={stageBg ? { background: stageBg } : undefined}>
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
        <StageInner initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .6 }}>
          {/* orbit lights */}
          <OrbitLayer>
            {Array.from({ length: 7 }).map((_, i) => (
              <Dot
                key={i}
                style={{ top: `${10 + i * 12}%`, left: `${(i * 13 + 8) % 90}%` }}
                animate={{ x: [0, 40, -20, 0], y: [0, -30, 18, 0], scale: [1, 1.2, .9, 1] }}
                transition={{ duration: 12 + i * 3, repeat: Infinity, delay: i * .8 }}
              />
            ))}
          </OrbitLayer>
          

          {/* brand */}
          <Wordmark>BAND:IT</Wordmark>
          <Subline>AI로 영감을 로고로 — minimal · bold · transparent</Subline>

          {/* equalizer */}
          <EqWrap aria-hidden>
            {bars.map((i) => (
              <EqBar
                key={i}
                initial={{ height: randH() }}
                animate={{ height: [randH(), randH(), randH()] }}
                transition={{ duration: 1.2 + (i % 5) * .15, repeat: Infinity, repeatType: "mirror" }}
              />
            ))}
          </EqWrap>
          {/* actions */}
          <Actions>
            <PrimaryBtn whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.96 }} onClick={openDemo}>
              🎨 로고 생성 데모
            </PrimaryBtn>
            <GhostBtn whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.96 }} onClick={() => setDetailOpen(true)}>
              자세히 보기
            </GhostBtn>
          </Actions>
        </StageInner>
      </Stage>

      <Footer>© {new Date().getFullYear()} BAND:IT — AI로 영감을 로고로 ✨</Footer>

      {/* ===== Demo Modal ===== */}
      <AnimatePresence>
        {demoOpen && (
          <>
            <DemoBackdrop key="demo-back" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeDemo} />
            <DemoCenter>
              <DemoSheet
                initial={{ scale: .86, opacity: 0, y: 28 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: .86, opacity: 0, y: 28 }}
                transition={{ type: "spring", stiffness: 300, damping: 24 }}
                onClick={(e) => e.stopPropagation()}
              >
                <DemoHead>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                      style={{ width: 32, height: 32, borderRadius: "50%", background: banditTheme.gradPrimary, display: "grid", placeItems: "center" }}
                    >
                      🎨
                    </motion.div>
                    <h2 style={{ margin: 0, fontSize: 22, fontWeight: 900 }}>BAND:IT 로고 생성 데모</h2>
                  </div>
                  <Close whileHover={{ scale: 1.1, rotate: 90 }} whileTap={{ scale: .9 }} onClick={closeDemo}>✕</Close>
                </DemoHead>

                <Progress>
                  <Fill initial={{ width: "0%" }} animate={{ width: `${progress}%` }} transition={{ duration: .5 }}>
                    <Shine animate={{ x: ["-50%", "120%"] }} transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }} />
                  </Fill>
                </Progress>

                <div style={{ minHeight: 360 }}>
                  <AnimatePresence mode="wait">
                    {/* Phase 0 */}
                    {phase === 0 && (
                      <motion.div key="p0" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 }}>
                        <SectionTitle>
                          <motion.span animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 1.4, repeat: Infinity }}>⌨️</motion.span>
                          가사 입력 중...
                        </SectionTitle>
                        <CodeBox>
                          <motion.div
                            style={{ position: "absolute", inset: 0, background: "linear-gradient(45deg,transparent,rgba(168,85,247,.12),transparent)" }}
                            animate={{ x: ["-100%", "100%"] }} transition={{ duration: 2, repeat: Infinity }}
                          />
                          <div style={{ position: "relative", zIndex: 1 }}>
                            {typed}
                            <motion.span animate={{ opacity: [1, 0] }} transition={{ duration: .8, repeat: Infinity }} style={{ color: banditTheme.accent, fontWeight: 800 }}>|</motion.span>
                          </div>
                        </CodeBox>
                      </motion.div>
                    )}

                    {/* Phase 1 */}
                    {phase === 1 && (
                      <motion.div key="p1" initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 16 }}>
                        <SectionTitle>
                          <motion.span animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity }}>🔍</motion.span>
                          키워드 추출 중...
                        </SectionTitle>
                        <CodeBox style={{ minHeight: 120, fontSize: 14, color: "#9fb0c6" }}>
                          {SAMPLE_LYRICS.join("\n")}
                        </CodeBox>
                        <KeywordWrap>
                          {SAMPLE_KEYWORDS.map((k, i) => (
                            <KeywordPill
                              key={k}
                              initial={{ scale: 0, rotate: -180 }}
                              animate={{ scale: 1, rotate: 0 }}
                              transition={{ delay: i * .15, type: "spring", stiffness: 280, damping: 16 }}
                              whileHover={{ scale: 1.08, y: -2 }}
                            >
                              #{k}
                            </KeywordPill>
                          ))}
                        </KeywordWrap>
                      </motion.div>
                    )}

                    {/* Phase 2 */}
                    {phase === 2 && (
                      <motion.div key="p2" initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .9 }}>
                        <SectionTitle>
                          <motion.span animate={{ scale: [1, 1.25, 1] }} transition={{ duration: 2, repeat: Infinity }}>✨</motion.span>
                          로고 생성 완료!
                        </SectionTitle>
                        <LogoStage initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
                          <motion.div
                            animate={{
                              background: [
                                "radial-gradient(circle at 0% 50%, rgba(168,85,247,.28), transparent 50%)",
                                "radial-gradient(circle at 100% 50%, rgba(59,130,246,.28), transparent 50%)",
                                "radial-gradient(circle at 50% 0%, rgba(236,72,153,.28), transparent 50%)",
                                "radial-gradient(circle at 50% 100%, rgba(168,85,247,.28), transparent 50%)",
                              ],
                            }}
                            transition={{ duration: 4, repeat: Infinity }}
                            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
                          />
                          <LogoText initial={{ scale: .9, rotate: -3 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 220, damping: 18 }}>
                            {SAMPLE_LOGO}
                          </LogoText>
                          <LogoHint initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .2 }}>
                            Minimal · Bold · Transparent Background
                          </LogoHint>
                        </LogoStage>

                        <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
                          <GhostBtn whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.96 }} onClick={replayDemo}>🔄 다시 보기</GhostBtn>
                          <PrimaryBtn whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.96 }} onClick={closeDemo}>🎉 완료!</PrimaryBtn>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </DemoSheet>
            </DemoCenter>
          </>
        )}
      </AnimatePresence>

      {/* ===== Detail Sheet ===== */}
      <AnimatePresence>
        {detailOpen && (
          <>
            <ModalBackdrop onClick={() => setDetailOpen(false)} />
            <ModalSheet onClick={(e) => e.stopPropagation()}>
              <ModalHeader>
                <h3>BAND:IT — 내가 한 일 정리</h3>
                <div className="spacer" />
                <button onClick={() => setDetailOpen(false)}>닫기</button>
              </ModalHeader>
              <ModalBody>
                <section>
                  <h4>AI 기반 로고 생성 자동화</h4>
                  <p><b>뮤직 & 로고 크리에이션</b> — 가사에서 <b>로고 네이밍</b>을 뽑고, 이미지 모델로 <b>로고 이미지</b>까지 자동 생성·배포하는 파이프라인을 구축.</p>
                </section>

                <section>
                  <h4>프로젝트 개요</h4>
                  <ul>
                    <li><b>프로젝트명</b>: AI를 활용한 뮤직 & 로고 크리에이션</li>
                    <li><b>목표</b>: 가사 기반으로 곡의 분위기에 어울리는 로고 텍스트를 생성하고, AI 이미지 모델로 로고 이미지를 자동 생성하여 제공</li>
                  </ul>
                </section>

                <section>
                  <h4>담당 파트</h4>
                  <ul>
                    <li><b>로고 생성 파이프라인 설계 및 구현</b></li>
                  </ul>
                </section>

                <section>
                  <h4>기간</h4>
                  <p>2025-02-24 ~ 2025-03-12</p>
                </section>

                <section>
                  <h4>주요 기능 및 워크플로우</h4>
                  <ol style={{ marginLeft: 18 }}>
                    <li><b>가사 분석 → 로고 네이밍</b>
                      <ul>
                        <li>GPT-4o-mini 모델에 한국어 가사를 입력</li>
                        <li>“10자 이내의 로고 네이밍” 제약 프롬프트 엔지니어링</li>
                        <li>예시 프롬프트: <br/>
                          <code>아래 가사의 핵심 키워드를 바탕으로 10자 이내의 로고 이름을 추천해줘.</code>
                        </li>
                      </ul>
                    </li>
                    <li><b>로고 이미지 자동 생성</b>
                      <ul>
                        <li>DALL·E 3 API 연동</li>
                        <li>“Minimalistic logo inspired by ‘로고 이름’” 스타일 프롬프트</li>
                        <li>컬러 팔레트·글꼴 분위기·투명 배경 옵션 제공</li>
                      </ul>
                    </li>
                    <li><b>이미지 후처리 & 포맷 변환</b>
                      <ul>
                        <li>생성된 PNG → SVG 변환(벡터화 라이브러리)</li>
                        <li>투명 배경, 고해상도 유지</li>
                      </ul>
                    </li>
                    <li><b>스토리지 및 배포</b>
                      <ul>
                        <li>AWS S3 자동 업로드</li>
                        <li>React 프론트엔드 미리보기 제공</li>
                      </ul>
                    </li>
                    <li><b>운영 및 통계</b>
                      <ul>
                        <li>요청 수/성공률/선호 스타일 <code>AiTable</code>에 기록</li>
                        <li>좋아요/재생성 피드백 수집·분석</li>
                      </ul>
                    </li>
                  </ol>
                </section>

                <section>
                  <h4>기술 스택</h4>
                  <ul>
                    <li><b>AI 모델</b>: OpenAI GPT-4o-mini, DALL·E 3</li>
                    <li><b>백엔드</b>: Python (Flask)</li>
                    <li><b>스토리지</b>: AWS S3</li>
                    <li><b>프론트엔드</b>: React (미리보기 컴포넌트)</li>
                    <li><b>데이터베이스</b>: MongoDB (<code>AiTable</code>)</li>
                  </ul>
                </section>

                <section>
                  <h4>구현 성과</h4>
                  <ul>
                    <li><b>자동화</b>: 수동 디자인 없이 3단계(텍스트→이미지→업로드)로 완결</li>
                    <li><b>속도</b>: 평균 5초 이내 로고 생성 및 배포</li>
                    <li><b>유연성</b>: 사용자별 스타일 옵션 조정 가능</li>
                    <li><b>확장성</b>: SVG 벡터화 파이프라인으로 다양한 해상도 지원</li>
                  </ul>
                </section>
              </ModalBody>
            </ModalSheet>
          </>
        )}
      </AnimatePresence>
    </Page>
  );
};

export default BanditPage;
