// src/pages/MainPageContainer.tsx
import React, {
  useMemo,
  useRef,
  useState,
  useCallback,
  useEffect,
  lazy,
  Suspense,
} from "react";
import styled from "styled-components";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { BackSide, Color, Vector3 } from "three";
import {
  Environment,
  Sphere,
  Stars,
  Sparkles,
  Text,
  Billboard,
  ContactShadows,
  RoundedBox,
} from "@react-three/drei";
import { EffectComposer, Bloom, Vignette, Noise } from "@react-three/postprocessing";
import { motion, AnimatePresence } from "framer-motion";
import TiltCards, { TiltCardItem } from "../components/TiltCards.tsx";
import { useNavigate } from "react-router-dom";

const PurgoIntro = lazy(() => import("../features/purgo/Intro.tsx"));
const ShowU = lazy(() => import("../features/showu/ShowU.tsx"));

/* ===================== 스타일 ===================== */
const Wrap = styled.main`
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background: #000;
`;

/* 배경: Intro 또는 3D Canvas */
const BgLayer = styled.div`
  position: absolute;
  inset: 0;
  z-index: 1;
`;

/* 일반(3D) 화면에서만 쓰는 상단/본문/드로워 컨테이너 */
const Overlay = styled.div`
  position: absolute;
  inset: 0;
  z-index: 10;
  display: flex;
  flex-direction: column;
`;

/* Intro 모드에서 쓰는 하단 검색바 고정 레이어 */
const BottomBar = styled.div`
  position: absolute;
  left: 0; right: 0; bottom: 0;
  z-index: 200;
  pointer-events: auto;
  background: transparent;
`;

const Header = styled.header`
  pointer-events: auto;
  padding: 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  background: rgba(0, 0, 0, 0.1);
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  z-index: 20;
  position: relative; /* 드롭다운 기준점 */

  .logo {
    font-size: 1.5rem;
    font-weight: 700;
    color: #fff;
    letter-spacing: -0.02em;
  }

  nav {
    display: flex;
    gap: 2rem;
    position: relative; /* 드롭다운 위치 기준 */
    a {
      color: rgba(255, 255, 255, 0.8);
      text-decoration: none;
      font-weight: 500;
      transition: color 0.3s ease;
      &:hover { color: #fff; }
      cursor: pointer;
    }
  }

  /* MyPage 드롭다운 */
  .mypage-menu {
    position: absolute;
    top: 56px;
    right: 0;
    background: rgba(15,18,28,0.92);
    border: 1px solid rgba(255,255,255,0.15);
    border-radius: 12px;
    padding: 10px;
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    z-index: 30;
    min-width: 220px;
  }
  .mypage-item {
    display: block;
    padding: 10px 12px;
    border-radius: 8px;
    color: #fff;
    text-decoration: none;
    font-weight: 600;
    transition: background .2s ease;
  }
  .mypage-item:hover { background: rgba(255,255,255,0.08); }

  @media (max-width: 768px) { nav { display: none; } }
`;

const MainContent = styled.div`
  flex: 1;
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.65fr);
  align-items: center;
  padding: 0 2rem;
  gap: 2rem;
  max-width: 1400px;
  width: 100%;
  margin: 0 auto;

  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
    text-align: center;
  }
`;

const HeroSection = styled.section<{ accent: string }>`
  .greeting {
    font-size: 1.125rem; color: ${({ accent }) => accent}; font-weight: 600; margin-bottom: 1rem; opacity: 0.9;
  }
  h1 {
    font-size: clamp(3rem, 8vw, 5rem); font-weight: 900; line-height: 1.1; margin: 0 0 1.5rem 0;
    width: clamp(720px, 95%, 1200px);
    max-width: none;
    overflow: visible;
    word-break: keep-all;
    background: linear-gradient(135deg, #ffffff 0%, ${({ accent }) => accent} 100%);
    -webkit-background-clip: text; background-clip: text; color: transparent; letter-spacing: -0.03em;
  }
  .subtitle { font-size: 1.25rem; color: rgba(255,255,255,0.8); line-height: 1.6; margin-bottom: 2rem; max-width: 500px; }
  .cta-buttons { display: flex; gap: 1rem; flex-wrap: wrap; }
  .btn {
    padding: 1rem 2rem; border: none; border-radius: 50px; font-weight: 600; cursor: pointer; transition: all .3s ease; text-decoration: none; display: inline-block;
    &.primary { background: linear-gradient(135deg, ${({ accent }) => accent}, #667eea); color:#fff;
      &:hover { transform: translateY(-2px); box-shadow: 0 10px 30px rgba(102,126,234,.4); }
    }
    &.secondary { background: transparent; color: ${({ accent }) => accent}; border:2px solid ${({ accent }) => accent};
      &:hover { background: ${({ accent }) => accent}; color:#000; }
    }
  }
  @media (max-width: 1024px) {
    .subtitle{max-width:none;} .cta-buttons{justify-content:center;}
    h1 { white-space: normal; width: 100%; }
  }
`;

const Footer = styled.footer`
  pointer-events: auto;
  padding: 2rem;
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  background: rgba(0, 0, 0, 0.1);
  z-index: 10;
  border-top: 1px solid rgba(255, 255, 255, 0.1);

  .search-form {
    max-width: 600px; margin: 0 auto; display: flex; gap: 1rem;
    input {
      flex: 1; padding: 1rem 1.5rem; border: 1px solid rgba(255,255,255,0.2); border-radius: 50px;
      background: rgba(255,255,255,0.1); color:#fff; outline:none; transition: all .3s ease;
      &:focus { border-color: #667eea; background: rgba(255,255,255,0.15); box-shadow: 0 0 0 3px rgba(102,126,234,.1); }
      &::placeholder { color: rgba(255,255,255,0.6); }
    }
    button {
      padding: 1rem 2rem; border: none; border-radius: 50px;
      background: linear-gradient(135deg, #667eea, #764ba2); color:#fff; font-weight:600; cursor:pointer; transition: all .3s ease; white-space:nowrap;
      &:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(102,126,234,.4); }
    }
  }
  .help-text { text-align:center; margin-top:1rem; color: rgba(255,255,255,0.6); font-size: .875rem; }

  @media (max-width: 768px) {
    .search-form { flex-direction: column; }
    .search-form input, .search-form button { width: 100%; }
  }
`;

/* ✨ 프로젝트 드로워(오른쪽 슬라이드 인) — 3D 모드에서만 사용 */
const ProjectDrawer = styled(motion.aside)`
  pointer-events: auto;
  position: absolute;
  top: 84px; 
  bottom: 100px;
  left: clamp(16px, 3vw, 48px);
  right: clamp(16px, 3vw, 48px);
  padding: 24px;
  overflow: hidden;
  background: rgba(10, 12, 22, 0.65);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border-radius: 16px;
  border: 1px solid rgba(255,255,255,0.15);
  display: grid;
  grid-template-rows: auto 1fr;
  row-gap: 16px;
  min-height: 0;
  z-index: 15;
  & > *:last-child { min-height: 0; overflow: auto; }
`;

const DrawerBar = styled.div`
  display: flex; align-items: center; gap: 12px;
  h4 { margin: 0; color: #fff; font-weight: 800; }
  .spacer { flex: 1; }
  button {
    pointer-events: auto; padding: 8px 12px; border-radius: 10px;
    border: 1px solid rgba(255,255,255,.22); background: rgba(255,255,255,.08); color: #fff; cursor: pointer;
  }
`;

const DrawerBody = styled.div`
  overflow: auto;
  padding-right: 4px;
`;

const Tag = styled.span`
  display: inline-block;
  padding: 8px 12px;
  border: 1px solid rgba(255,255,255,0.18);
  background: rgba(255,255,255,0.06);
  color: #fff;
  border-radius: 999px;
  font-size: .9rem;
  margin: 6px;
  white-space: nowrap;
`;

const TwoCol = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
  @media (max-width: 900px){ grid-template-columns: 1fr; }
`;

const Card = styled.div`
  padding: 16px;
  border: 1px solid rgba(255,255,255,0.14);
  border-radius: 12px;
  background: rgba(255,255,255,0.06);
  color: #e8ecff;
`;

/* ===================== 테마/프로젝트 ===================== */
type Theme = {
  bgA: string;
  bgB: string;
  accent: string;
  particles: "stars" | "sparkles" | "none";
};

type Project = {
  id: string;
  keywords: string[];
  title: string;
  desc: string;
  bullets: string[];
  links?: { label: string; href: string }[];
  theme: Theme;
};

const PRESETS: Record<string, Theme> = {
  ocean:  { bgA: "#0b1536", bgB: "#0a3d5e", accent: "#7df9ff", particles: "sparkles" },
  sunset: { bgA: "#170936", bgB: "#ff5b84", accent: "#ffd29b", particles: "sparkles" },
  neon:   { bgA: "#070707", bgB: "#1a0033", accent: "#36f9f6", particles: "stars" },
  forest: { bgA: "#06201a", bgB: "#1b4637", accent: "#9ff7c1", particles: "none" },
  galaxy: { bgA: "#04060f", bgB: "#180631", accent: "#8a7bff", particles: "stars" },
};

const PROJECTS: Project[] = [
  {
    id: "purgo",
    keywords: ["purgo","퍼르고","욕설","profanity"],
    title: "Purgo — AI 욕설 순화 서비스",
    desc: "말풍선 인터랙션, 3D 텍스트 드롭, 스크롤 애니메이션 중심 설계·구현.",
    bullets: [
      "Frontend PL / React·TypeScript·GSAP·AOS·styled-components",
      "서비스 소개 페이지 디자인 및 퍼블리싱"
    ],
    links: [{ label: "GitHub", href: "https://github.com/suwon1234" }],
    theme: { ...PRESETS.ocean, accent: "#7df9ff", particles: "sparkles" }
  },
  {
    id: "showu",
    keywords: ["show u","showu","뮤지컬","ott"],
    title: "Show U — 뮤지컬 OTT",
    desc: "영상 업로드/재생, 퍼블리싱 및 애니메이션 설계.",
    bullets: [
      "Frontend: React·styled-components·AWS S3",
      "Backend: Node.js·Express·MongoDB"
    ],
    links: [{ label: "GitHub", href: "https://github.com/suwon1234" }],
    theme: { ...PRESETS.neon, accent: "#36f9f6", particles: "stars" }
  },
  {
    id: "reuse",
    keywords: ["reuse","리유즈","중고거래"],
    title: "Re:Use — 중고 거래 플랫폼",
    desc: "이미지 업로드 API, 게시물 CRUD, Kafka 비동기 처리.",
    bullets: [
      "Spring Boot · Kafka · Redis · AWS S3",
      "백엔드 참여 / REST API 설계 및 구현"
    ],
    links: [{ label: "GitHub", href: "https://github.com/suwon1234" }],
    theme: { ...PRESETS.forest, accent: "#9ff7c1", particles: "none" }
  },
  {
    id: "bandit",
    keywords: ["band:it","bandit","로고","ai"],
    title: "BAND:IT — AI 로고 생성",
    desc: "AI 모델 연동 API, 생성 이미지 저장/반환.",
    bullets: [
      "Python · Spring Boot · S3 · MongoDB",
      "AI 백엔드 연동"
    ],
    links: [{ label: "GitHub", href: "https://github.com/suwon1234" }],
    theme: { ...PRESETS.galaxy, accent: "#8a7bff", particles: "stars" }
  },
  {
    id: "movie",
    keywords: ["영화","리뷰","커뮤니티"],
    title: "Movie:Review — 영화 리뷰 커뮤니티",
    desc: "댓글/좋아요/리뷰 CRUD UI, 참여형 콘텐츠 환경 구축.",
    bullets: [
      "React · JavaScript · HTML/CSS",
      "프론트엔드 참여"
    ],
    links: [{ label: "GitHub", href: "https://github.com/suwon1234" }],
    theme: { ...PRESETS.sunset, accent: "#ffd29b", particles: "sparkles" }
  }
];

function findProject(prompt: string): Project | null {
  const p = prompt.toLowerCase();
  return PROJECTS.find(prj => prj.keywords.some(k => p.includes(k))) ?? null;
}

function colorFromHexMaybe(text: string) {
  const HEX = text.match(/#(?:[0-9a-fA-F]{3}){1,2}/g)?.[0];
  if (!HEX) return null;
  try { return new Color(HEX).getStyle(); } catch { return null; }
}

function themeFromPrompt(prompt: string): Theme {
  const p = prompt.toLowerCase();
  const hex = colorFromHexMaybe(p);
  if (hex) return { bgA: hex, bgB: "#090b1a", accent: hex, particles: "sparkles" };

  if (p.includes("ocean") || p.includes("바다")) return PRESETS.ocean;
  if (p.includes("sunset") || p.includes("노을") || p.includes("석양")) return PRESETS.sunset;
  if (p.includes("neon")   || p.includes("네온")  || p.includes("미래")) return PRESETS.neon;
  if (p.includes("forest") || p.includes("숲")   || p.includes("초록")) return PRESETS.forest;
  if (p.includes("galaxy") || p.includes("우주") || p.includes("은하")) return PRESETS.galaxy;

  return PRESETS.galaxy;
}

/* ===================== ✅ 라우팅 유틸 ===================== */
const ROUTE_BY_ID: Record<string, string> = {
  purgo: "/purgo",
  showu: "/showu",
  reuse: "/reuse",
  bandit: "/bandit",
  movie: "/movie",
};
const ROUTE_BY_KEYWORD: Array<{ test: RegExp; route: string; id: keyof typeof ROUTE_BY_ID }> = [
  { test: /^(purgo|퍼르고|욕설)$/i, route: ROUTE_BY_ID.purgo, id: "purgo" },
  { test: /^(showu|show-?u|show|뮤지컬|ott)$/i, route: ROUTE_BY_ID.showu, id: "showu" },
  { test: /^(reuse|리유즈|중고거래)$/i, route: ROUTE_BY_ID.reuse, id: "reuse" },
  { test: /^(band:it|bandit|로고|ai)$/i, route: ROUTE_BY_ID.bandit, id: "bandit" },
  { test: /^(movie|영화|리뷰|커뮤니티)$/i, route: ROUTE_BY_ID.movie, id: "movie" },
];

function normalizeThemeToken(t: string) {
  const a: Record<string, string> = { "석양":"sunset", "바다":"ocean", "숲":"forest", "네온":"neon", "우주":"galaxy", "은하":"galaxy" };
  const low = t.toLowerCase();
  return a[low] ?? t;
}

const isHex = (t: string) => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(t);
const isThemeToken = (t: string) =>
  ["sunset","석양","ocean","바다","forest","숲","neon","네온","galaxy","우주","은하"].includes(t.toLowerCase()) || isHex(t);

/* ===================== 셰이더 하늘 ===================== */
const CloudSky: React.FC<{ colorA: string; colorB: string; speed?: number }> = ({
  colorA, colorB, speed = 0.05,
}) => {
  const mat = useRef<any>(null);
  useFrame(({ clock }) => { if (mat.current) mat.current.uniforms.uTime.value = clock.getElapsedTime() * speed; });

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uColorA: { value: new Color(colorA) },
    uColorB: { value: new Color(colorB) },
  }), [colorA, colorB]);

  const vertex = `
    varying vec3 vPos;
    void main() {
      vPos = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
    }
  `;
  const fragment = `
    uniform float uTime;
    uniform vec3 uColorA;
    uniform vec3 uColorB;
    varying vec3 vPos;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453123); }
    float noise(in vec2 p){
      vec2 i=floor(p); vec2 f=fract(p);
      float a=hash(i), b=hash(i+vec2(1.,0.)), c=hash(i+vec2(0.,1.)), d=hash(i+vec2(1.,1.));
      vec2 u=f*f*(3.-2.*f);
      return mix(a,b,u.x)+ (c-a)*u.y*(1.-u.x) + (d-b)*u.x*u.y;
    }
    float fbm(vec2 p){
      float v=0.0; float a=0.5;
      for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.0; a*=0.5; }
      return v;
    }
    void main(){
      vec2 uv = normalize(vPos).xy*0.5 + 0.5;
      float t = fbm(uv*3.0 + uTime*0.03);
      vec3 grad = mix(uColorA, uColorB, uv.y);
      vec3 col = mix(grad, vec3(1.0), smoothstep(0.55, 0.95, t));
      gl_FragColor = vec4(col, 1.0);
    }
  `;

  return (
    <mesh scale={[120, 120, 120]}>
      <sphereGeometry args={[1, 64, 64]} />
      <shaderMaterial
        ref={mat}
        args={[{ uniforms, vertexShader: vertex, fragmentShader: fragment, side: BackSide }]}
      />
    </mesh>
  );
};

/* ===================== 둥둥 모션 ===================== */
type FloatingProps = {
  children: React.ReactNode;
  amp?: number;
  rot?: number;
  speed?: number;
  pos?: [number, number, number];
  phase?: number;
  rotate?: boolean;
  lockRoll?: boolean;
};

const Floating: React.FC<FloatingProps> = ({
  children, amp = 0.35, rot = 0.4, speed = 1, pos = [0,0,0], phase = 0,
  rotate = true, lockRoll = true
}) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * speed + phase;
    const y = Math.sin(t) * amp;

    if (!ref.current) return;
    ref.current.position.set(pos[0], pos[1] + y, pos[2]);

    if (rotate) {
      const rx = Math.sin(t * 0.8) * rot * 0.2;
      const ry = Math.cos(t * 0.6) * rot * 0.3;
      const rz = lockRoll ? 0 : Math.sin(t * 0.4) * rot * 0.15;
      ref.current.rotation.set(rx, ry, rz);
    } else {
      ref.current.rotation.set(0, 0, 0);
    }
  });
  return <group ref={ref}>{children}</group>;
};

/* ===================== 로고 배지 ===================== */
type BadgeProps = {
  label: string;
  bg: string;
  fg: string;
  size?: [number, number];
  thickness?: number;
};

const LogoBadge: React.FC<BadgeProps> = ({ label, bg, fg, size=[1.8,1.1], thickness=0.25 }) => {
  const [w, h] = size;
  return (
    <group>
      <RoundedBox args={[w, h, thickness]} radius={0.18} smoothness={8}>
        <meshPhysicalMaterial
          color={bg}
          roughness={0.25}
          metalness={0.0}
          transmission={0.05}
          clearcoat={0.6}
        />
      </RoundedBox>

      <Billboard position={[0, 0, thickness/2 + 0.001]} follow lockZ>
        <Text
          anchorX="center"
          anchorY="middle"
          fontSize={Math.min(w, h) * 0.55}
          color={fg}
          outlineWidth={0.02}
          outlineColor="rgba(0,0,0,0.65)"
          material-depthTest={false}
          material-toneMapped={false}
          renderOrder={999}
        >
          {label}
        </Text>
      </Billboard>
    </group>
  );
};

/* ===================== 3D 오브젝트들 (3D 모드) ===================== */
const SceneObjects: React.FC<{ accent: string }> = ({ accent }) => {
  const { viewport } = useThree();
  const w = viewport.width, h = viewport.height;
  return (
    <group>
      <Floating amp={0.35} speed={1.1} pos={[-w*0.28,  h*0.15, -0.4]} phase={0.2} rotate={false}>
        <LogoBadge label="JS" bg="#f7df1e" fg="#111111" size={[1.6, 1.1]} />
      </Floating>

      <Floating amp={0.28} speed={0.95} pos={[ w*0.22, -h*0.05, 0]} phase={1.3} rotate={false}>
        <LogoBadge label="TS" bg="#3178c6" fg="#ffffff" size={[1.7, 1.1]} />
      </Floating>

      <Floating amp={0.42} speed={1.25} pos={[ 0, -h*0.22, -0.2]} phase={2.1} rotate={false}>
        <LogoBadge label="React" bg="#61dafb" fg="#0b1430" size={[2.2, 1.1]} />
        <group position={[0, 0, -0.6]}>
          <Sphere args={[0.35, 48, 48]}>
            <meshPhysicalMaterial
              color={accent}
              roughness={0.15}
              metalness={0.1}
              transmission={0.8}
              opacity={0.9}
              transparent
            />
          </Sphere>
        </group>
      </Floating>
    </group>
  );
};

/* ===================== 메인 ===================== */
const MainPageContainer: React.FC = () => {
  const [prompt, setPrompt] = useState("");
  const [theme, setTheme] = useState<Theme>(PRESETS.galaxy);
  const navigate = useNavigate();
  const [showMyPageMenu, setShowMyPageMenu] = useState(false);
  const myPageRef = useRef<HTMLDivElement | null>(null);

  // Intro 모드: purgo / showu
  const [purgoActive, setPurgoActive] = useState(false);
  const [showUActive, setShowUActive] = useState(false);
  const [introPreset] = useState<string>("purgo");
  const [showUPreset] = useState<string>("neon");

  const [showProjects, setShowProjects] = useState(false);
  const [showSkills, setShowSkills] = useState(false);
  const [showEdu, setShowEdu] = useState(false);

  const submit = useCallback((e: React.FormEvent) => {
    e.preventDefault();

    const raw = prompt.trim();
    if (!raw) return;

    const tokens = raw.split(/[,\s/]+/).filter(Boolean);
    const themeTok = tokens.find((t) => isThemeToken(t));
    const presetQ = themeTok ? `?preset=${encodeURIComponent(normalizeThemeToken(themeTok))}` : "";

    for (const t of tokens) {
      const found = ROUTE_BY_KEYWORD.find((r) => r.test.test(t));
      if (found) {
        setPurgoActive(false);
        setShowUActive(false);
        navigate(found.route + presetQ);
        return;
      }
    }

    const prj = findProject(raw);
    if (prj && ROUTE_BY_ID[prj.id]) {
      setPurgoActive(false);
      setShowUActive(false);
      navigate(ROUTE_BY_ID[prj.id] + presetQ);
      return;
    }

    setPurgoActive(false);
    setShowUActive(false);
    setTheme(themeFromPrompt(raw));
  }, [prompt, navigate]);

  // 사전 로드
  useEffect(() => {
    if (/purgo|퍼르고/i.test(prompt)) import("../features/purgo/Intro.tsx");
    if (/showu|show\-?u|뮤지컬|ott/i.test(prompt)) import("../features/showu/ShowU.tsx");
  }, [prompt]);

  // ESC & click-away로 드로워/메뉴 닫기
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowProjects(false);
        setShowSkills(false);
        setShowEdu(false);
        setShowMyPageMenu(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (!myPageRef.current) return;
      if (!myPageRef.current.contains(e.target as Node)) {
        setShowMyPageMenu(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const { bgA, bgB, accent, particles } = theme;
  const tiltItems: TiltCardItem[] = PROJECTS.map(p => ({ id: p.id, title: p.title, description: p.desc }));

  // Skills / Education 데이터
  const SKILLS = {
    Frontend: ["React", "TypeScript", "JavaScript", "styled-components", "Framer Motion", "Three.js (@react-three/fiber)", "AOS", "GSAP"],
    Backend: ["Node.js", "Express", "Spring Boot", "Python"],
    Data_Infra: ["MongoDB", "Redis", "Kafka", "AWS S3"],
    Tools: ["Git/GitHub", "Vite", "Webpack", "ESLint/Prettier", "Jest + React Testing Library"],
  };

  type EduSection = {
    title: string;
    period?: string;
    points: string[];
  };

  const EDUCATION: EduSection[] = [
    {
      title: "코리아IT아카데미",
      period: "2024-07-23 ~ 2025-06-09",
      points: ["프론트엔드 · 백엔드 과정 수료"],
    },
    {
      title: "SK 쉴더스 지능형 애플리케이션 2기",
      period: "2024-12-21 ~ 2025-06-05",
      points: [
        "산업 도메인 디지털 컨버전스: Java, JavaScript, React, Spring Boot, SQL",
        "클라우드 & 데이터처리: Python, Apache Kafka",
        "생성형 AI 활용 기법: GenAI, 머신러닝, 딥러닝",
      ],
    },
    {
      title: "학교 인공지능 과제",
      period: "2025-04-20 ~ 2025-06-30",
      points: [
        "AI 프롬프트 인젝션에 관한 간단한 논문 작성",
        "FastText + BERT 결합한 프롬프트 인젝션 탐지 모델 개발",
      ],
    },
    {
      title: "구글 IT 교육 (Coursera)",
      points: ["수료 증빙 이미지 보유 (여러 과정 수료)"],
    },
    {
      title: "한이음 — 스마트 해상물류",
      period: "2024-07-01 ~ 2024-10-31",
      points: ["논문 작성 및 학술대회 참여", "적대적 공격 탐지 연구"],
    },
    {
      title: "수원대학교 (정보보호학과)",
      period: "2020-03-23 ~ 2026-02-14 (졸업예정)",
      points: [
        "학업 성적 장학: 2023-2학기 성적우수 20%, 2024-1학기 성적우수 20%, 2024-2학기 성적우수 30%",
      ],
    },
    {
      title: "Certification",
      points: [
        "ADsP — 공부: 2025-04-20 ~ 2025-05-20 / 취득: 2025-06-13",
        "프롬프트 엔지니어 2급 — 공부: 2025-05-10 ~ 2025-05-20 / 취득: 2025-06-13",
        "SQLD — 공부: 2025-05-20 ~ 2025-05-31 / 취득: 2025-06-20",
        "정보처리기사 — 공부: 2025-06-30 ~ 진행중 / 필기 합격",
      ],
    },
  ];

  return (
    <Wrap>
      {/* 배경 레이어 */}
      <BgLayer>
        {purgoActive ? (
          <Suspense fallback={
            <div style={{display:'flex',justifyContent:'center',alignItems:'center',height:'100%',color:'#fff',fontSize:18,background:'#000'}}>
              Loading Purgo...
            </div>
          }>
            <PurgoIntro active preset={introPreset} />
          </Suspense>
        ) : showUActive ? (
          <Suspense fallback={
            <div style={{display:'flex',justifyContent:'center',alignItems:'center',height:'100%',color:'#fff',fontSize:18,background:'#000'}}>
              Loading Show U...
            </div>
          }>
            <ShowU active preset={showUPreset} />
          </Suspense>
        ) : (
          <Canvas
            gl={{ antialias: true, powerPreference: "high-performance" }}
            dpr={[1, 2]}
            camera={{ position: new Vector3(0, 0, 8), fov: 45 }}
          >
            <CloudSky colorA={bgA} colorB={bgB} />
            {particles === "stars" && <Stars radius={80} depth={60} count={1800} factor={4} fade />}
            {particles === "sparkles" && <Sparkles count={500} scale={80} size={3} speed={0.4} opacity={0.8} />}
            <Environment preset="studio" />
            <SceneObjects accent={accent} />
            <ContactShadows position={[0, -2.6, 0]} opacity={0.2} scale={20} blur={2.4} far={6} />
            <EffectComposer>
              <Bloom intensity={0.75} luminanceThreshold={0.12} luminanceSmoothing={0.25} />
              <Noise opacity={0.03} />
              <Vignette eskil={false} offset={0.2} darkness={0.6} />
            </EffectComposer>
          </Canvas>
        )}
      </BgLayer>

      {/* 일반(3D) 모드에서만 상단/본문/드로워 출력 */}
      {!purgoActive && !showUActive && (
        <Overlay>
          <Header>
            <div className="logo">Portfolio</div>
            <nav ref={myPageRef}>
              <a
                href="#skills"
                onClick={(e) => { e.preventDefault(); setShowSkills(true); }}
              >
                Skills
              </a>
              <a
                href="#education"
                onClick={(e) => { e.preventDefault(); setShowEdu(true); }}
              >
                Education
              </a>
              <a
                href="#mypage"
                onClick={(e) => {
                  e.preventDefault();
                  setShowMyPageMenu((v) => !v); // 토글
                }}
              >
                MyPage
              </a>

              {showMyPageMenu && (
                <div className="mypage-menu">
                  <a
                    className="mypage-item"
                    href="https://github.com/suwon1234"
                    target="_blank"
                    rel="noreferrer"
                  >
                    GitHub 바로가기
                  </a>
                  <a
                    className="mypage-item"
                    href="https://insight1430.tistory.com"
                    target="_blank"
                    rel="noreferrer"
                  >
                    블로그(Tistory) 바로가기
                  </a>
                </div>
              )}
            </nav>
          </Header>

          <MainContent>
            <HeroSection accent={accent}>
              <h1>Full Stack</h1>
              <h1>개발자 박성진입니다.</h1>
              <p className="subtitle">창의적이고 혁신적인 웹 애플리케이션을 만드는 풀스택 개발자입니다.</p>
              <div className="cta-buttons">
                <button className="btn primary" onClick={() => setShowProjects(true)}>프로젝트 보기</button>
              </div>
            </HeroSection>
          </MainContent>

          {/* Projects Drawer */}
          <AnimatePresence>
            {showProjects && (
              <ProjectDrawer
                initial={{ x: "100%", opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: "100%", opacity: 0 }}
                transition={{ type: "spring", stiffness: 70, damping: 20 }}
              >
                <DrawerBar>
                  <h4>Projects</h4>
                  <div className="spacer" />
                  <button onClick={() => setShowProjects(false)}>닫기 ✕</button>
                </DrawerBar>
                <TiltCards
                  items={PROJECTS.map(p => ({ id: p.id, title: p.title, description: p.desc }))}
                  onSelect={(item: TiltCardItem) => {
                    const route = ROUTE_BY_ID[item.id as keyof typeof ROUTE_BY_ID] || `/${item.id}`;
                    setShowProjects(false);
                    navigate(route);
                  }}
                />
              </ProjectDrawer>
            )}
          </AnimatePresence>

          {/* Skills Drawer */}
          <AnimatePresence>
            {showSkills && (
              <ProjectDrawer
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: "100%", opacity: 0 }}
                transition={{ type: "spring", stiffness: 70, damping: 20 }}
                style={{ top: 84, bottom: 100 }}
              >
                <DrawerBar>
                  <h4>Skills</h4>
                  <div className="spacer" />
                  <button onClick={() => setShowSkills(false)}>닫기 ✕</button>
                </DrawerBar>
                <DrawerBody>
                  <TwoCol>
                    <Card>
                      <h5 style={{margin:"0 0 10px", color:"#fff"}}>Frontend</h5>
                      {SKILLS.Frontend.map(s => <Tag key={s}>{s}</Tag>)}
                    </Card>
                    <Card>
                      <h5 style={{margin:"0 0 10px", color:"#fff"}}>Backend</h5>
                      {SKILLS.Backend.map(s => <Tag key={s}>{s}</Tag>)}
                    </Card>
                    <Card>
                      <h5 style={{margin:"0 0 10px", color:"#fff"}}>Data / Infra</h5>
                      {SKILLS.Data_Infra.map(s => <Tag key={s}>{s}</Tag>)}
                    </Card>
                    <Card>
                      <h5 style={{margin:"0 0 10px", color:"#fff"}}>Tools & Testing</h5>
                      {SKILLS.Tools.map(s => <Tag key={s}>{s}</Tag>)}
                    </Card>
                  </TwoCol>
                </DrawerBody>
              </ProjectDrawer>
            )}
          </AnimatePresence>

          {/* Education Drawer */}
          <AnimatePresence>
            {showEdu && (
              <ProjectDrawer
                initial={{ y: "100%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: "100%", opacity: 0 }}
                transition={{ type: "spring", stiffness: 70, damping: 20 }}
                style={{ top: 84, bottom: 100 }}
              >
                <DrawerBar>
                  <h4>Education</h4>
                  <div className="spacer" />
                  <button onClick={() => setShowEdu(false)}>닫기 ✕</button>
                </DrawerBar>
                <DrawerBody>
                  <TwoCol>
                    {EDUCATION.map((sec) => (
                      <Card key={sec.title}>
                        <h5 style={{margin:"0 0 10px", color:"#fff"}}>{sec.title}</h5>
                        <ul style={{margin:0, paddingLeft: "18px"}}>
                          {sec.points.map(p => <li key={p} style={{margin:"6px 0"}}>{p}</li>)}
                        </ul>
                      </Card>
                    ))}
                  </TwoCol>
                </DrawerBody>
              </ProjectDrawer>
            )}
          </AnimatePresence>

          {/* 일반 모드의 하단 검색바 */}
          <Footer>
            <form className="search-form" onSubmit={submit}>
              <input
                type="text"
                placeholder="프로젝트 검색 (예: purgo, showu, reuse, bandit, movie, ocean, sunset, #7df9ff)"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              />
              <button type="submit">검색</button>
            </form>
            <p className="help-text">
              키워드를 입력하면 해당 페이지로 이동하거나, 테마가 바뀝니다. (purgo / showu / reuse / bandit / movie 예: purgo/석양,숲,네온,바다(지금은 4가지 밖에 없습니다))
            </p>
          </Footer>
        </Overlay>
      )}
     
    </Wrap>
  );
};

export default MainPageContainer;
