// =============================================
// NouvelleVaguePage.tsx — UI using styles from NouvelleStyle
// =============================================
import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  theme,
  styles,
  GlobalReset,
  GlobalKeyframes,
  curtainStyle,
  type CurtainSide,
  nav,
  hero,
  ribbon,
  getFilmCardStyle,
  filmOverlay,
  filmDot,
  statsGrid,
  reviews,
  cta,
  modal,
} from "./NouvelleStyle.ts";
import { useNavigate, useSearchParams } from "react-router-dom";

/* ---------- Runtime Theme Presets (쿼리로 스킨 변경) ---------- */
type Skin = {
  name: string;
  bg: string;            // 전체 배경(페이지)
  panel: string;         // 섹션/카드 바탕
  accent: string;        // 포인트 컬러
  text: string;          // 기본 텍스트
  subText: string;       // 서브 텍스트
};
const SKINS: Record<string, Skin> = {
  sunset: {
    name: "sunset",
    bg: "linear-gradient(180deg, #170936 0%, #ff5b84 45%, #ffd29b 100%)",
    panel: "rgba(255,255,255,0.06)",
    accent: "#ffd29b",
    text: "#ffffff",
    subText: "rgba(255,255,255,0.8)",
  },
  ocean: {
    name: "ocean",
    bg: "linear-gradient(180deg, #0b1536 0%, #0a3d5e 60%, #66d7ff 100%)",
    panel: "rgba(255,255,255,0.06)",
    accent: "#7df9ff",
    text: "#ffffff",
    subText: "rgba(255,255,255,0.8)",
  },
  neon: {
    name: "neon",
    bg: "radial-gradient(60% 60% at 50% 20%, #2b004d 0%, #070707 65%)",
    panel: "rgba(255,255,255,0.07)",
    accent: "#36f9f6",
    text: "#eef3ff",
    subText: "rgba(238,243,255,0.8)",
  },
  forest: {
    name: "forest",
    bg: "linear-gradient(180deg, #06201a 0%, #1b4637 60%, #9ff7c1 120%)",
    panel: "rgba(255,255,255,0.06)",
    accent: "#9ff7c1",
    text: "#f2fff7",
    subText: "rgba(242,255,247,0.85)",
  },
  galaxy: {
    name: "galaxy",
    bg: "radial-gradient(60% 60% at 50% 0%, #2a1055 0%, #04060f 65%)",
    panel: "rgba(255,255,255,0.06)",
    accent: "#8a7bff",
    text: "#eaf0ff",
    subText: "rgba(234,240,255,0.85)",
  },
};
function normalizePreset(p?: string | null) {
  if (!p) return "galaxy";
  const m: Record<string,string> = { 석양:"sunset", 바다:"ocean", 숲:"forest", 네온:"neon", 우주:"galaxy", 은하:"galaxy" };
  const key = (p || "").toLowerCase();
  return SKINS[key] ? key : (SKINS[m[key]] ? m[key] : "galaxy");
}

/* ----- Sample Data ----- */
const FILMS = ["네 멋대로 해라", "클레오", "쥴과 짐", "알파빌", "피에로", "주말", "밴드 어 파트", "컨템프트"];
const STATS = [
  { value: "15.2K", label: "Reviews" },
  { value: "4.8K", label: "Films" },
  { value: "97%", label: "Critics Score" },
  { value: "18ms", label: "Response Time" },
];
const REVIEWS = [
  { title: "자유로운 카메라, 살아있는 순간들", author: "cinephile_kr", content: "정형화된 틀을 벗어난 프레이밍이 생생한 감정을 전달한다. 즉흥성이 만들어내는 마법.", rating: "★★★★★" },
  { title: "도시와 사랑, 그리고 시간", author: "nouvelle_wave", content: "파리의 거리가 하나의 캐릭터가 되어 이야기를 이끌어간다. 시적이면서도 현실적.", rating: "★★★★☆" },
  { title: "영화사를 바꾼 혁명적 순간", author: "film_theory", content: "점프컷의 대담함, 자연광의 아름다움. 이것이 진정한 시네마 베리테다.", rating: "★★★★★" },
];

/* ----- Page Container (글로벌 리셋 + 키프레임) ----- */
const PageContainer: React.FC<React.PropsWithChildren & { skin: Skin }> = ({ children, skin }) => (
  <div
    style={{
      ...styles.pageContainer,
      background: skin.bg,               // ✅ 쿼리에 따른 배경 변경
      color: skin.text,
      transition: "background 500ms ease",
      minHeight: "100vh",
    }}
  >
    <GlobalReset />
    <GlobalKeyframes />
    {children}
  </div>
);

const Curtain: React.FC<{ side: CurtainSide; isOpen: boolean }> = ({ side, isOpen }) => (
  <motion.div
    initial={{ x: 0 }}
    animate={{ x: isOpen ? (side === "left" ? "-100%" : "100%") : 0 }}
    transition={{ duration: 1.2, ease: [0.25, 0.46, 0.45, 0.94], delay: 0.3 }}
    style={curtainStyle(side)}
  />
);

/* ----- UI blocks ----- */
const Navigation: React.FC<{ accent: string }> = ({ accent }) => {
  const navigate = useNavigate();

  const handleBack = () => {
    // 히스토리가 있으면 뒤로, 없으면 홈
    if (window.history.length > 1) navigate(-1);
    else navigate("/");
  };

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={theme.animations.smooth}
      style={{
        ...nav.wrap,
        // 상단 바도 약간의 투명 패널로
        background: "rgba(0,0,0,0.15)",
        borderBottom: "1px solid rgba(255,255,255,0.12)",
        backdropFilter: "blur(10px)",
      }}
    >
      <div style={nav.brand}>
        <span style={{ ...nav.brandText, color: "#fff" }}>NOUVELLE VAGUE</span>
      </div>

      <motion.div
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        style={{ ...nav.pill, color: "#000", background: accent, fontWeight: 800 }}
      >
        시네마 리뷰
      </motion.div>

      <button
        onClick={handleBack}
        style={{
          position: "fixed",
          top: 60,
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
    </motion.nav>
  );
};

const HeroSection: React.FC<{ skin: Skin }> = ({ skin }) => (
  <motion.section
    initial={{ y: 30, opacity: 0, scale: 0.98 }}
    animate={{ y: 0, opacity: 1, scale: 1 }}
    transition={{ ...theme.animations.spring, delay: 1.5 }}
    style={{
      ...hero.section,
      // 섹션 패널 톤을 스킨에 맞춰 조정
      background:
        skin.name === "sunset"
          ? "linear-gradient(180deg, rgba(255,210,155,0.12), rgba(255,91,132,0.10))"
          : skin.name === "ocean"
          ? "linear-gradient(180deg, rgba(125,249,255,0.10), rgba(10,61,94,0.10))"
          : skin.name === "neon"
          ? "linear-gradient(180deg, rgba(54,249,246,0.10), rgba(26,0,51,0.10))"
          : skin.name === "forest"
          ? "linear-gradient(180deg, rgba(159,247,193,0.10), rgba(27,70,55,0.10))"
          : "linear-gradient(180deg, rgba(138,123,255,0.10), rgba(4,6,15,0.10))",
      border: "1px solid rgba(255,255,255,0.10)",
    }}
  >
    <div style={hero.scanBar}>
      <motion.div
        animate={{ x: ["0%", "100%"] }}
        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        style={{
          width: "30%",
          height: "100%",
          background: "linear-gradient(90deg, transparent, white, transparent)",
          filter: "blur(1px)",
        }}
      />
    </div>

    <motion.div
      initial={{ scale: 0.9 }}
      animate={{ scale: 1 }}
      transition={{ duration: 0.8, delay: 1.8 }}
      style={{ ...hero.badge, background: skin.accent, color: "#000", fontWeight: 900 }}
    >
      NEW WAVE CINEMA
    </motion.div>

    <motion.h1
      initial={{ letterSpacing: "0.02em" as any }}
      animate={{ letterSpacing: "0.08em" as any }}
      transition={{ duration: 1, delay: 2 }}
      style={{
        ...hero.title,
        background: `linear-gradient(135deg, #ffffff 0%, ${skin.accent} 100%)`,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
      }}
    >
      NOUVELLE VAGUE
    </motion.h1>

    <p style={{ ...hero.sub, color: skin.subText }}>시네마의 새로운 물결, 영화 비평의 혁신적 공간</p>

    <div style={hero.grid}>
      {[
        { title: "시네마틱 에디터", desc: "몰입감 있는 리뷰 작성 환경" },
        { title: "큐레이션 알고리즘", desc: "개인 취향 기반 영화 추천" },
        { title: "실시간 토론", desc: "영화광들과의 깊이 있는 대화" },
      ].map((f, i) => (
        <motion.div
          key={f.title}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 2.2 + i * 0.1 }}
          whileHover={{ y: -4, scale: 1.02 }}
          style={{
            ...hero.card,
            background: "rgba(0,0,0,0.18)",
            border: "1px solid rgba(255,255,255,0.10)",
          }}
        >
          <h3 style={{ ...hero.cardTitle, color: skin.text }}>{f.title}</h3>
          <p style={{ ...hero.cardDesc, color: skin.subText }}>{f.desc}</p>
        </motion.div>
      ))}
    </div>
  </motion.section>
);

const FilmRibbon: React.FC<{ films: string[]; accent: string }> = ({ films, accent }) => {
  const list = useMemo(() => [...films, ...films, ...films], [films]);
  return (
    <div style={{ ...ribbon.wrap, borderTop: "1px solid rgba(255,255,255,0.08)" }}>
      <div style={ribbon.track}>
        {list.map((film, i) => (
          <motion.div
            key={`${film}-${i}`}
            whileHover={{ scale: 1.05, y: -5 }}
            style={{ ...getFilmCardStyle(film), boxShadow: `0 8px 24px rgba(0,0,0,.25)` }}
          >
            <div style={{ ...filmOverlay, color: accent }}>{film}</div>
            <div style={{ ...filmDot, background: accent }} />
          </motion.div>
        ))}
      </div>
    </div>
  );
};

const StatsGrid: React.FC<{ stats: { value: string; label: string }[]; accent: string; subText: string }> = ({ stats, accent, subText }) => (
  <div style={statsGrid.wrap}>
    {stats.map((s, i) => (
      <motion.div
        key={s.label}
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ delay: i * 0.1 }}
        viewport={{ once: true }}
        style={{ ...statsGrid.card, background: "rgba(0,0,0,0.18)", border: "1px solid rgba(255,255,255,0.10)" }}
      >
        <div style={{ ...statsGrid.value, color: "#fff" }}>{s.value}</div>
        <div style={{ ...statsGrid.label, color: subText }}>{s.label}</div>
        <div style={{ ...statsGrid.bar, background: accent }} />
      </motion.div>
    ))}
  </div>
);

const ReviewsSection: React.FC<{ reviews: { title: string; author: string; content: string; rating: string }[]; subText: string }> = ({ reviews: items, subText }) => (
  <div style={reviews.wrap}>
    <div style={reviews.head}>
      <div style={reviews.headDot} />
      <h2 style={{ ...reviews.title, color: "#fff" }}>FEATURED REVIEWS</h2>
      <div style={reviews.headLine} />
    </div>
    <div style={reviews.grid}>
      {items.map((r, i) => (
        <motion.article
          key={r.title}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
          viewport={{ once: true }}
          whileHover={{ scale: 1.02 }}
          style={{ ...reviews.card, background: "rgba(0,0,0,0.18)", border: "1px solid rgba(255,255,255,0.10)" }}
        >
          <div style={reviews.cardHead}>
            <div style={reviews.avatar} />
            <div>
              <h3 style={{ ...reviews.cardTitle, color: "#fff" }}>{r.title}</h3>
              <p style={{ ...reviews.cardAuthor, color: subText }}>@{r.author}</p>
            </div>
          </div>
          <p style={{ ...reviews.cardBody, color: "#eaeefc" }}>{r.content}</p>
          <div style={reviews.stars}>{r.rating}</div>
        </motion.article>
      ))}
    </div>
  </div>
);

const CallToAction: React.FC<{ onExplore: () => void; accent: string }> = ({ onExplore, accent }) => (
  <div style={cta.wrap}>
    <div style={cta.row}>
      <motion.button
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.95 }}
        onClick={onExplore}
        style={{ ...cta.primary, background: accent, color: "#000", fontWeight: 900, border: "1px solid rgba(0,0,0,0.2)" }}
      >
        자세히 보기
      </motion.button>
      <motion.button
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.95 }}
        style={{ ...cta.ghost, borderColor: accent, color: "#fff" }}
      >
        컬렉션 보기
      </motion.button>
    </div>
  </div>
);

/* ===== NEW: Detail modal with full Frontend write-up (black text + red/yellow emphasis) ===== */
const DetailModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const Red: React.FC<React.PropsWithChildren> = ({ children }) => (
    <span style={{ color: "#e11d48", fontWeight: 800 }}>{children}</span>
  );
  const Yellow: React.FC<React.PropsWithChildren> = ({ children }) => (
    <span style={{ background: "#fde047", color: "#111", fontWeight: 800, padding: "0 .2em", borderRadius: 4 }}>{children}</span>
  );

  const codeBox: React.CSSProperties = {
    background: "#f5f5f5",
    border: "1px solid #e5e7eb",
    borderRadius: 8,
    padding: "12px 14px",
    whiteSpace: "pre-wrap",
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace',
    color: "#111",
    fontSize: 12.5,
    lineHeight: 1.55,
  };

  const sectionTitle: React.CSSProperties = { margin: "18px 0 8px", fontSize: 16, fontWeight: 900, color: "#0b0b0b" };
  const smallTitle: React.CSSProperties = { margin: "14px 0 6px", fontSize: 14, fontWeight: 800, color: "#0b0b0b" };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} style={modal.backdrop} />
          <div style={modal.centerLayer}>
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} style={modal.card}>
              <div style={modal.head}>
                <h3 style={modal.headTitle}>Nouvelle Vague Project — Frontend 상세내용</h3>
                <button onClick={onClose} style={modal.headBtn}>닫기</button>
              </div>

              <div style={{ ...modal.body, color: "#0b0b0b" }}>
                {/* (중략) — 내부 설명은 동일 */}
                <h4 style={sectionTitle}>1. 프로젝트 개요</h4>
                <ul style={modal.listUl}>
                  <li style={modal.listLi}><b style={modal.bold}>프로젝트명</b>: <span style={modal.text}> Movie Review & Blog Web App</span></li>
                  <li style={modal.listLi}><b style={modal.bold}>개발 기간</b>: <span style={modal.text}> 2024.12.10 ~ 2024.12.20 </span> (<Yellow>10일</Yellow>)</li>
                  <li style={modal.listLi}><b style={modal.bold}>프로젝트 목적</b>: <span style={modal.text}> 사용자에게 영화 검색/리뷰 및 게시판 기능 제공</span></li>
                </ul>

                {/* 2. 주요 기능 (프론트엔드) */}
                <h4 style={sectionTitle}>2. 주요 기능 (프론트엔드)</h4>

                <h5 style={smallTitle}>2.1. 영화 리스트 & 카드 UI</h5>
                <ul style={modal.listUl}>
                  <li style={modal.listLi}><b style={modal.bold}>Movie.jsx / MovieContainer.js</b>: API 영화 데이터를 카드로 렌더링</li>
                  <li style={modal.listLi}>카드 Hover 시 이미지 <Yellow>확대 애니메이션</Yellow></li>
                  <li style={modal.listLi}>카드 클릭 → <code style={modal.bold}>/movie/moviereview/:id</code> 라우팅</li>
                  <li style={modal.listLi}><b style={modal.bold}>WeekMovie.jsx</b>: 이달의 인기/추천 영화 랜덤 5개, <Yellow>반응형 그리드</Yellow></li>
                </ul>

                <h5 style={smallTitle}>2.2. 영화 상세 & 리뷰</h5>
                <ul style={modal.listUl}>
                  <li style={modal.listLi}><b style={modal.bold}>MovieReview.jsx / MovieReviewContainer.js</b>: 상세(포스터, 제목, 줄거리, 평균 평점) + 배우 카드</li>
                  <li style={modal.listLi}><Red>리뷰 작성 모달</Red> (로그인 필요), 별점(1~5) UI, 제출 시 POST → 상태 즉시 반영</li>
                  <li style={modal.listLi}>본인 작성 리뷰만 <Yellow>수정/삭제</Yellow> 표시, PUT/DELETE 처리</li>
                  <li style={modal.listLi}><b style={modal.bold}>Login.jsx</b>: 성공 시 <code style={modal.bold}>localStorage.userDetail</code> 저장 → 헤더/버튼 상태 반영</li>
                </ul>

                <h5 style={smallTitle}>2.3. 영화 게시판(블로그)</h5>
                <ul style={modal.listUl}>
                  <li style={modal.listLi}><b style={modal.bold}>MovieBlog.jsx / MovieBlogContainer.js</b>: 전체 게시글 카드형 목록, 클릭 시 상세 이동</li>
                  <li style={modal.listLi}><b style={modal.bold}>MyBlog.jsx</b>: 로그인 유저 글만 필터링, <Yellow>Create</Yellow> 라우팅 버튼</li>
                  <li style={modal.listLi}><b style={modal.bold}>CreateBlog.jsx</b>: 제목/영화제목/내용 입력 → POST, 업로드 중 로딩 처리</li>
                  <li style={modal.listLi}><b style={modal.bold}>Modify.jsx</b>: 기존 데이터 GET 후 수정 PUT</li>
                  <li style={modal.listLi}><b style={modal.bold}>PostDetail.jsx</b>: 썸네일·제목·작성자·작성일·내용 전체 출력 (댓글/좋아요 슬롯 확보)</li>
                </ul>

                {/* 3. 기술 스택 */}
                <h4 style={sectionTitle}>3. 기술 스택 (프론트엔드)</h4>
                <ul style={modal.listUl}>
                  <li style={modal.listLi}><b style={modal.bold}>React</b> (Hooks), <b style={modal.bold}>React Router v6</b>, <b style={modal.bold}>styled-components</b>, <b style={modal.bold}>axios</b></li>
                  <li style={modal.listLi}>토큰 인증을 <Yellow>axios 인터셉터</Yellow>로 처리 (Access/Refresh)</li>
                  <li style={modal.listLi}>날짜: dayjs/moment · 알림: react-toastify · 아이콘: react-icons/lucide-react</li>
                </ul>

                <div style={smallTitle}>라우팅 설정 예시</div>
                <pre style={codeBox}>{`<Routes>
  <Route path="/" element={<Main />} />
  <Route path="/movie" element={<MovieContainer />} />
  <Route path="/movie/moviereview/:id" element={<MovieReviewContainer />} />
  <Route path="/movieblog" element={<MovieBlogContainer />} />
  <Route path="/movieblog/post/:id" element={<PostDetailContainer />} />
  <Route path="/myblog" element={<MyBlogContainer />} />
  <Route path="/createblog" element={<CreateBlogContainer />} />
  <Route path="/modify/:id" element={<ModifyContainer />} />
  <Route path="/weekmovie" element={<WeekMovie />} />
</Routes>`}</pre>

                {/* 4. 파일 구조 */}
                <h4 style={sectionTitle}>4. 컴포넌트 구조 및 파일 구조</h4>
                <pre style={codeBox}>{`src/
├─ components/
│   ├─ Main.jsx
│   ├─ Movie/ (MovieContainer.js, Movie.jsx, style.js)
│   ├─ MovieReview/ (MovieReviewContainer.js, MovieReview.jsx, ActorCard.jsx, CastContainer.jsx, style.js)
│   ├─ MovieBlog/ (MovieBlogContainer.js, MovieBlog.jsx, style.js)
│   ├─ PostDetail/ (PostDetailContainer.js, PostDetail.jsx, style.js)
│   ├─ MyBlog/ (MyBlogContainer.js, MyBlog.jsx, style.js)
│   ├─ CreateBlog/ (CreateBlogContainer.js, CreateBlog.jsx, style.js)
│   ├─ Modify/ (ModifyContainer.js, Modify.jsx, style.js)
│   ├─ WeekMovie/ (WeekMovie.jsx, style.js)
│   ├─ Login/ (Login.jsx, style.js)
│   └─ common/ (Header.jsx, Footer.jsx, style.js)
├─ hooks/useAuth.js
├─ api/ (movieApi.js, reviewApi.js, postApi.js, authApi.js)
├─ App.jsx, index.js, Routes.js, style.js
`}</pre>

                {/* 5. UI/UX */}
                <h4 style={sectionTitle}>5. UI/UX 및 디자인 포인트</h4>
                <ol style={{ margin: "0 0 0 18px" }}>
                  <li style={modal.listLi}><Yellow>카드 Hover</Yellow> 확대 애니메이션, 포스터 <code style={modal.bold}>object-fit: cover</code></li>
                  <li style={modal.listLi}><Yellow>반응형</Yellow> 미디어쿼리(768px/480px)로 레이아웃 최적화</li>
                  <li style={modal.listLi}><b style={modal.bold}>별점 UI</b>: Hover 색상 변경, 클릭으로 점수 반영</li>
                  <li style={modal.listLi}><b style={modal.bold}>모달 + 토스트</b>: 흐름 유지하며 피드백 제공</li>
                  <li style={modal.listLi}>일관된 색/폰트, 대비 높은 텍스트</li>
                  <li style={modal.listLi}><b style={modal.bold}>페이지 전환 UX</b>: 라우팅 시 스크롤 초기화, 로딩/에러 상태 표시</li>
                </ol>

                {/* 6. 코드 예시 (발췌) */}
                <h4 style={sectionTitle}>6. 실제 코드 예시 (발췌)</h4>

                <div style={smallTitle}>6.1. Movie.jsx</div>
                <pre style={codeBox}>{`import React from "react";
import { useNavigate } from "react-router-dom";
import S from "./style";

const Movie = ({ movie }) => {
  const navigate = useNavigate();
  return (
    <S.Card onClick={() => navigate(\`/movie/moviereview/\${movie.id}\`)}>
      <div className="image-container">
        <img src={movie.posterUrl} alt={movie.title} />
      </div>
      <div className="title">{movie.title}</div>
    </S.Card>
  );
};
export default Movie;`}</pre>

                <div style={smallTitle}>6.2. MovieReview.jsx (리뷰 작성/목록)</div>
                <pre style={codeBox}>{`// 로그인 판별 → 모달 열기 → POST 후 상태 즉시 반영,
// 본인 리뷰만 수정/삭제 노출 처리 등 핵심 로직 구현`}</pre>

                <div style={smallTitle}>6.3. MovieBlog.jsx (게시판 리스트)</div>
                <pre style={codeBox}>{`useEffect(() => {
  postApi.getAllPosts().then(res => setPosts(res.data));
}, []);`}</pre>

                {/* 7. 배운 점 */}
                <h4 style={sectionTitle}>7. 프로젝트에서 얻은 경험</h4>
                <ul style={modal.listUl}>
                  <li style={modal.listLi}><Yellow>컴포넌트화</Yellow>로 재사용성/유지보수성 향상</li>
                  <li style={modal.listLi}><b style={modal.bold}>상태 관리 + 비동기</b> (로딩/에러/토스트)</li>
                  <li style={modal.listLi}><b style={modal.bold}>styled-components</b>로 일관된 <Yellow>디자인 시스템</Yellow> 기반</li>
                  <li style={modal.listLi}><b style={modal.bold}>인증/권한</b> 분기 UI, <b style={modal.bold}>동적 라우팅</b> 경험</li>
                </ul>

                {/* 8. 결론 및 향후 개선 */}
                <h4 style={sectionTitle}>8. 결론 및 향후 개선</h4>
                <ul style={modal.listUl}>
                  <li style={modal.listLi}><b style={modal.bold}>검색/필터</b> 추가</li>
                  <li style={modal.listLi}><b style={modal.bold}>페이지네이션/무한스크롤</b>로 성능·UX 개선</li>
                  <li style={modal.listLi}><b style={modal.bold}>이미지 최적화</b> (lazy-loading)</li>
                  <li style={modal.listLi}><b style={modal.bold}>테스트 코드</b> (Jest + RTL)</li>
                  <li style={modal.listLi}><b style={modal.bold}>디자인 시스템</b> 고도화 (Button/Input/Card 모듈화)</li>
                </ul>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>

  );
};

/* ----- Page ----- */
const NouvelleVague: React.FC = () => {
  const [curtainsOpen, setCurtainsOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [searchParams] = useSearchParams();

  // 쿼리에서 preset 읽기 (예: ?preset=sunset / ?preset=석양)
  const skinKey = normalizePreset(searchParams.get("preset"));
  const skin = SKINS[skinKey];

  useEffect(() => {
    const t = window.setTimeout(() => setCurtainsOpen(true), 500);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <PageContainer skin={skin}>
      {/* Curtains */}
      <Curtain side="left" isOpen={curtainsOpen} />
      <Curtain side="right" isOpen={curtainsOpen} />

      {/* Main */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: curtainsOpen ? 1 : 0 }}
        transition={{ delay: 1.8, duration: 0.6 }}
      >
        <Navigation accent={skin.accent} />
        <HeroSection skin={skin} />
        <FilmRibbon films={FILMS} accent={skin.accent} />
        <StatsGrid stats={STATS} accent={skin.accent} subText={skin.subText} />
        <ReviewsSection reviews={REVIEWS} subText={skin.subText} />
        <CallToAction onExplore={() => setModalOpen(true)} accent={skin.accent} />
        <footer style={{ ...styles.footer, color: skin.subText }}>© 2024 Nouvelle Vague — 영화는 영원하다</footer>
      </motion.div>

      <DetailModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </PageContainer>
  );
};

export default NouvelleVague;
