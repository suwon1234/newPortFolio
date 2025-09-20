// =============================================
// ReUsePage.tsx  (UI/로직 전용)
// - 검색/필터/정렬 + 카드 목록 + 사이드 패널
// - “자세히 보기”는 거래 가이드 패널 안에서만 동작
// - 모달에 박성진 요약(1~10 + 마무리) + 이미지 2장 추가
// - 텍스트: 기본 검정(#111), 강조 노란색 하이라이트
// - ✅ preset 쿼리(석양/sunset/hex)로 배경색 동적 변경
// =============================================
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  GlobalReUse, Page, Header, HeaderBar, Logo, SearchWrap, Input, Button, Toolbar,
  Filters, Chip, SortSelect, Main, Board, ListCol, SideCol, CardGrid, Card, Thumb, Info,
  Title, Meta, Price, Badge, FavBtn, Panel, StickyPromo, EmptySide, Footer,
  ModalBackdrop, ModalSheet, ModalHeader, ModalBody, BackButton, BodyForceBlack
} from "./ReUseStyle.ts";
import { reuseTheme } from "./ReUseStyle.ts";
import { useNavigate, useLocation } from "react-router-dom";

// ===== 타입 =====
export type Product = {
  id: string;
  title: string;
  price: number;
  category: "디지털" | "패션" | "리빙" | "도서/취미" | "기타";
  condition: "S" | "A" | "B" | "C"; // S=미개봉, A=최상, B=양호, C=사용감
  location: string;
  timeAgo: string;
  thumb?: string;
  liked?: boolean;
};

// ===== 목업 데이터 =====
const MOCK: Product[] = [
  { id: "p1", title: "아이패드 에어4 64GB", price: 370000, category: "디지털", condition: "A", location: "수원 영통", timeAgo: "1시간 전", thumb: "https://images.unsplash.com/photo-1510552776732-01acc9a4a5a4?q=80&w=1200&auto=format&fit=crop", liked: true },
  { id: "p2", title: "나이키 에어포스 270", price: 69000, category: "패션", condition: "B", location: "서울 송파", timeAgo: "3시간 전", thumb: "https://images.unsplash.com/photo-1608231387042-66d1773070a5?q=80&w=1200&auto=format&fit=crop" },
  { id: "p3", title: "이케아 스툴 의자", price: 15000, category: "리빙", condition: "A", location: "인천 송도", timeAgo: "어제", thumb: "https://images.unsplash.com/photo-1484101403633-562f891dc89a?q=80&w=1200&auto=format&fit=crop" },
  { id: "p4", title: "클린코드(로버트 C. 마틴)", price: 12000, category: "도서/취미", condition: "B", location: "수원 망포", timeAgo: "2일 전", thumb: "https://images.unsplash.com/photo-1526318472351-c75fcf070305?q=80&w=1200&auto=format&fit=crop" },
  { id: "p5", title: "캠핑머그 & 버너 세트", price: 38000, category: "기타", condition: "S", location: "부산 광안리", timeAgo: "방금", thumb: "https://images.unsplash.com/photo-1508296695146-257a814070b4?q=80&w=1200&auto=format&fit=crop" },
  { id: "p6", title: "PS5 슬림 디스크", price: 450000, category: "디지털", condition: "A", location: "서울 강남", timeAgo: "4시간 전", thumb: "https://images.unsplash.com/photo-1607853202273-797f1c22a38e?q=80&w=1200&auto=format&fit=crop" },
  { id: "p7", title: "무지 크루넥 스웨트", price: 19000, category: "패션", condition: "A", location: "서울 성수", timeAgo: "1일 전", thumb: "https://images.unsplash.com/photo-1520975757728-32bf57fbb4f6?q=80&w=1200&auto=format&fit=crop" },
  { id: "p8", title: "수납형 사이드테이블", price: 32000, category: "리빙", condition: "B", location: "경기 용인", timeAgo: "5시간 전", thumb: "https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?q=80&w=1200&auto=format&fit=crop" },
  { id: "p9", title: "레고 클래식 박스", price: 22000, category: "도서/취미", condition: "S", location: "대구 수성", timeAgo: "3일 전", thumb: "https://images.unsplash.com/photo-1589287708058-33c3a16a20bc?q=80&w=1200&auto=format&fit=crop" },
];

const CATS = ["전체", "디지털", "패션", "리빙", "도서/취미", "기타"] as const;
type Cat = typeof CATS[number];

type SortKey = "최신순" | "가격↑" | "가격↓";
const sorters: Record<SortKey, (a: Product, b: Product) => number> = {
  최신순: (a, b) => (a.id < b.id ? 1 : -1), // 임시
  "가격↑": (a, b) => a.price - b.price,
  "가격↓": (a, b) => b.price - a.price,
};

function priceKRW(v: number) { return v.toLocaleString("ko-KR") + "원"; }

const ConditionBadge: Record<Product["condition"], React.ReactNode> = {
  S: <Badge $tone="mint">미개봉</Badge>,
  A: <Badge $tone="good">최상</Badge>,
  B: <Badge $tone="warn">양호</Badge>,
  C: <Badge>사용감</Badge>,
};

/** 노란 강조 컴포넌트 */
const Em: React.FC<React.PropsWithChildren<{ inline?: boolean }>> = ({ children, inline = true }) => (
  <span
    style={{
      display: inline ? "inline" : "inline-block",
      background: "#fff59d",
      color: "#111",
      padding: "0 .25em",
      borderRadius: 4,
    }}
  >
    {children}
  </span>
);

/* ===== ✅ preset 쿼리로 배경색 변경 지원 ===== */
const koToPreset = (t: string) => {
  const m: Record<string, string> = {
    "석양": "sunset",
    "바다": "ocean",
    "숲": "forest",
    "네온": "neon",
    "우주": "galaxy",
    "은하": "galaxy",
  };
  const low = t.toLowerCase();
  return m[low] ?? low;
};
type ThemeOverride = Partial<Record<keyof typeof reuseTheme, string>>;

const PRESET_TO_VARS: Record<string, ThemeOverride> = {
  sunset: { bg: "#ffd29b" },
  ocean:  { bg: "#7df9ff" },
  neon:   { bg: "#36f9f6" },
  forest: { bg: "#9ff7c1" },
  galaxy: { bg: "#8a7bff" },
};
const HEX_RE = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

// ===== 모달용 백엔드 요약(박성진: 1~10 + 마무리) =====
const BackendSummary: React.FC = () => {
  return (
    <section aria-labelledby="backend-title" style={{ marginTop: 24, color: "#111" }}>
      <h4 id="backend-title" style={{ color: "#111" }}>
        Re:Use — Backend 요약 (담당: <u>박성진</u>)
      </h4>

      {/* 이미지 2장: 실제 스샷/다이어그램으로 교체 */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, margin: "12px 0 8px" }}>
        <img
          src="https://images.unsplash.com/photo-1518779578993-ec3579fee39f?q=80&w=1400&auto=format&fit=crop"
          alt="서비스 아키텍처 다이어그램"
          style={{ width: "100%", height: 160, objectFit: "cover", borderRadius: 10 }}
        />
        <img
          src="https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?q=80&w=1400&auto=format&fit=crop"
          alt="AWS S3 / RDS / Redis 구성"
          style={{ width: "100%", height: 160, objectFit: "cover", borderRadius: 10 }}
        />
      </div>

      {/* 1. 프로젝트 개요(Backend) */}
      <ul style={{ marginTop: 8 }}>
        <li><b>기간</b>: 2025.02.07 ~ 2025.02.18</li>
        <li><b>역할(박성진)</b>: <Em>상품 페이지(조회/상세)</Em>, <Em>찜</Em>, <Em>상품 등록</Em>, <Em>장바구니</Em></li>
      </ul>

      {/* 2. 맡은 역할 및 주요 책임 */}
      <details style={{ marginTop: 8 }}>
        <summary><b>주요 책임</b></summary>
        <ul style={{ marginTop: 8 }}>
          <li><Em>상품 CRUD</Em> API 설계/구현, MySQL 연동, S3 이미지 업로드/삭제</li>
          <li><Em>찜</Em> 추가/삭제/조회, JWT 사용자 구분, Redis 캐시로 인기·빈출 응답 최적화</li>
          <li><Em>상품 등록</Em> 유효성 검사(제목·가격·카테고리), 관리자 검수 API 설계</li>
          <li><Em>장바구니</Em> 담기/삭제/조회, 주문 테이블 이관(모의 결제)</li>
        </ul>
      </details>

      {/* 3. 구현 기술 및 아키텍처 */}
      <details style={{ marginTop: 8 }}>
        <summary><b>스택 & 아키텍처</b></summary>
        <div style={{ marginTop: 8 }}>
          <p><b>스택</b>: Java 17, Spring Boot 3, Spring Web/JPA/Security, MySQL(RDS), AWS S3, Redis, Kafka, JWT, Eureka GW, Maven, GitHub Actions→EC2</p>
          <p><b>아키텍처</b>: Client → API Gateway(Eureka) → Spring Boot App → (RDS/Redis/S3) · Service Layer(Products/Wishlist/Cart)</p>
        </div>
      </details>

      {/* 4. 주요 기능 및 구현 상세 */}
      <details style={{ marginTop: 8 }}>
        <summary><b>핵심 구현</b></summary>
        <ul style={{ marginTop: 8 }}>
          <li><b>등록 & S3</b>: Multipart 업로드 → 공개 URL 저장 → 실패 시 트랜잭션 롤백 및 S3 정리</li>
          <li><b>조회</b>: 키워드/페이징/정렬, 조회수 기반 인기 추천(<Em>Redis ZSet</Em>)</li>
          <li><b>찜</b>: 중복 방지, 사용자별 목록, 토글 시 인기 통계 갱신</li>
          <li><b>장바구니</b>: (userId, productId) 복합키로 중복 방지, 주문 이관 후 비우기</li>
        </ul>
      </details>

      {/* 5. 보안 및 인증 처리 */}
      <details style={{ marginTop: 8 }}>
        <summary><b>보안(JWT)</b></summary>
        <ul style={{ marginTop: 8 }}>
          <li>민감 API(<Em>authenticated</Em>), 조회 API(<Em>permitAll</Em>)</li>
          <li>JWT 필터/리프레시 토큰, CORS 허용, CSRF 비활성</li>
        </ul>
      </details>

      {/* 6. AWS S3 연동 */}
      <details style={{ marginTop: 8 }}>
        <summary><b>AWS S3</b></summary>
        <ul style={{ marginTop: 8 }}>
          <li>객체 업로드/삭제, PublicRead, 경로 컨벤션: <code>{`products/{year}/{month}/{uuid}`}</code></li>
          <li>민감값은 환경변수/Secrets Manager로 관리</li>
        </ul>
      </details>

      {/* 7. 에러 처리/예외 관리 */}
      <details style={{ marginTop: 8 }}>
        <summary><b>에러 처리</b></summary>
        <ul style={{ marginTop: 8 }}>
          <li><b>CustomException + GlobalExceptionHandler</b>로 일관 JSON 응답</li>
          <li>DB 롤백 시 S3 객체 정리로 Dead File 방지</li>
        </ul>
      </details>

      {/* 8~10. 도전/해결, 결과, 협업 */}
      <details style={{ marginTop: 8 }}>
        <summary><b>도전 & 해결 → 결과</b></summary>
        <ul style={{ marginTop: 8 }}>
          <li><b>S3 병목</b>: <Em>@Async</Em> + 프론트 폴링/WS로 UX 개선</li>
          <li><b>찜 N+1</b>: <Em>EntityGraph/fetch join</Em>로 DB 호출 최소화</li>
          <li><b>장바구니 동시성</b>: <Em>복합키</Em>로 중복 저장 차단</li>
          <li><b>토큰 만료</b>: 인터셉터 기반 재발급 협업</li>
          <li><b>결과</b>: 등록/수정/삭제/찜/장바구니 안정화, 인기 추천 실사용, JWT 보안 강화, MSA 흐름 검증</li>
          <li><b>협업</b>: PR 리뷰, Notion 명세, Gateway 경유 연동 테스트</li>
        </ul>
      </details>

      {/* 마무리 */}
      <div style={{ marginTop: 10, paddingTop: 8, borderTop: "1px dashed var(--line, #e5e7eb)" }}>
        <p style={{ margin: 0 }}>
          <b>마무리</b> — 박성진은 Re:Use에서 <Em>상품/찜/등록/장바구니</Em> 백엔드를 책임지고
          <Em> S3·JWT·Redis·MSA </Em>를 안정적으로 적용했다. 이후 테스트 커버리지 확대와 트래픽 대비(이미지 리사이징·CDN·모니터링)로
          더 견고한 시스템을 목표로 한다.
        </p>
      </div>
    </section>
  );
};

const ReUsePage: React.FC = () => {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<Cat>("전체");
  const [sortKey, setSortKey] = useState<SortKey>("최신순");
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const [selected, setSelected] = useState<Product | null>(null); // ✅ 카드 선택
  const navigate = useNavigate();
  const location = useLocation(); // ✅ 쿼리 읽기

  /* ✅ preset=값 쿼리로 배경색 동적 변경 */
useEffect(() => {
  const params = new URLSearchParams(location.search);
  const raw = params.get("preset");
  const root = document.documentElement;

  // 이전 값 백업 (computed 기준으로 가져오면 초기 CSS 변수도 복구 가능)
  const prevBg = getComputedStyle(root).getPropertyValue("--bg");
  let changed = false;

  if (!raw) {
    root.style.removeProperty("--bg");
  } else if (HEX_RE.test(raw)) {
    root.style.setProperty("--bg", raw);
    changed = true;
  } else {
    const preset = koToPreset(raw);
    const vars = PRESET_TO_VARS[preset];
    if (vars?.bg) {
      root.style.setProperty("--bg", vars.bg);
      changed = true;
    } else {
      root.style.removeProperty("--bg");
    }
  }

  // ✅ cleanup은 반드시 void를 반환해야 함
  return () => {
    if (changed) {
      // 이전 값 복구
      if (prevBg) root.style.setProperty("--bg", prevBg);
      else root.style.removeProperty("--bg");
    }
  };
}, [location.search]);

  /* ✅ 모달 상태 */
  const [active, setActive] = useState<null | Product>(null);

  const data = useMemo(() => {
    let list = [...MOCK];
    if (cat !== "전체") list = list.filter((p) => p.category === cat);
    if (q.trim()) list = list.filter((p) => p.title.toLowerCase().includes(q.toLowerCase()));
    if (selected && !list.some(p => p.id === selected.id)) setSelected(null);
    return list.sort(sorters[sortKey]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, cat, sortKey]);

  const toggleLike = (id: string) => setLiked((s) => ({ ...s, [id]: !s[id] }));
  const openModal = useCallback((p: Product) => setActive(p), []);
  const closeModal = useCallback(() => setActive(null), []);

  /* ✅ 모달 열릴 때 바디 스크롤 잠금 + ESC 닫기 */
  useEffect(() => {
    if (active) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeModal();
      window.addEventListener("keydown", onKey);
      return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
    }
  }, [active, closeModal]);

  const handleSelectCard = (p: Product) => setSelected(p);

  return (
    <Page>
      <GlobalReUse />
      <div className="su-noise" />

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

      {/* 헤더 */}
      <Header>
        <HeaderBar>
          <Logo onClick={() => { setQ(""); setCat("전체"); setSortKey("최신순"); setSelected(null); }}>
            <span className="drop" /> Re:Use
          </Logo>
          <SearchWrap>
            <Input placeholder="무엇을 찾으시나요? (예: 아이패드, 책상, 레고)" value={q} onChange={(e) => setQ(e.target.value)} />
            <Button $tone="primary" type="button">검색</Button>
          </SearchWrap>
          <Toolbar>
            <Button type="button">로그인</Button>
            <Button $tone="ghost" type="button">내상점</Button>
          </Toolbar>
        </HeaderBar>
      </Header>

      {/* 필터 */}
      <Filters>
        {CATS.map((c) => (
          <Chip key={c} $active={cat === c} onClick={() => setCat(c)} aria-pressed={cat === c}>
            {c}
          </Chip>
        ))}
        <div style={{ flex: 1 }} />
        <SortSelect value={sortKey} onChange={(e) => setSortKey(e.target.value as SortKey)} aria-label="정렬">
          <option value="최신순">최신순</option>
          <option value="가격↑">가격↑</option>
          <option value="가격↓">가격↓</option>
        </SortSelect>
      </Filters>

      {/* 메인 */}
      <Main>
        <Board>
          <ListCol>
            <CardGrid>
              {data.map((p) => {
                const isSelected = selected?.id === p.id;
                return (
                  <Card
                    key={p.id}
                    onClick={() => handleSelectCard(p)}
                    style={{
                      outline: isSelected ? `2px solid ${reuseTheme.mint}` : "none",
                      cursor: "pointer",
                    }}
                    aria-pressed={isSelected}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") handleSelectCard(p);
                    }}
                  >
                    <Thumb $src={p.thumb}>
                      <FavBtn
                        aria-label="찜"
                        onClick={(e) => { e.stopPropagation(); toggleLike(p.id); }}
                        $active={liked[p.id] ?? p.liked}
                        title="찜하기"
                      >
                        ♥
                      </FavBtn>
                    </Thumb>
                    <Info>
                      <Title>{p.title}</Title>
                      <Meta>
                        <Badge $tone="mint">{p.category}</Badge>
                        {ConditionBadge[p.condition]}
                        <span>{p.location}</span>
                        <span>· {p.timeAgo}</span>
                      </Meta>
                      <Price>{priceKRW(p.price)}</Price>
                      {/* 카드 내부 '자세히 보기' 버튼 없음 */}
                    </Info>
                  </Card>
                );
              })}
            </CardGrid>
          </ListCol>

          {/* 오른쪽 패널 */}
          <SideCol>
            <Panel>
              <h4 style={{ margin: 0 }}>거래 가이드</h4>
              <p style={{ margin: 0, color: "var(--sub)", fontSize: 13 }}>
                직거래 시 공용장소에서 만나고, 고가 제품은 시리얼 확인을 권장합니다.
              </p>
              <ul style={{ margin: "8px 0 12px", padding: "0 0 0 18px", color: "var(--sub)", fontSize: 13 }}>
                <li>에스크로/안전결제 사용</li>
                <li>직거래 전 제품 상태 확인</li>
                <li>의심 계정 신고하기</li>
              </ul>

              {/* 여기서만 모달 오픈 */}
              <Button
                $tone="primary"
                type="button"
                style={{ width: "100%" }}
                disabled={!selected}
                onClick={() => selected && openModal(selected)}
                title={selected ? "선택한 상품 자세히 보기" : "상품을 먼저 선택하세요"}
              >
                {selected ? "선택한 상품 자세히 보기" : "상품을 선택하면 자세히 보기 가능"}
              </Button>
            </Panel>

            <StickyPromo style={{ marginTop: 14 }}>
              <b style={{ color: reuseTheme.mint }}>Re:Use Week</b>
              <p style={{ margin: "6px 0 0", color: "var(--sub)", fontSize: 13 }}>
                이번 주 인기 카테고리: 디지털 · 리빙 · 도서/취미
              </p>
            </StickyPromo>

            {selected ? (
              <Panel style={{ marginTop: 14 }}>
                <h4 style={{ margin: 0 }}>선택한 상품</h4>
                <p style={{ margin: "6px 0 0", color: "var(--sub)", fontSize: 13 }}>
                  <b>{selected.title}</b> — {selected.location} · {selected.timeAgo}
                </p>
                <p style={{ margin: "6px 0 0" }}>
                  {ConditionBadge[selected.condition]} <Price style={{ display: "inline-block", marginLeft: 8 }}>{priceKRW(selected.price)}</Price>
                </p>
              </Panel>
            ) : (
              <EmptySide style={{ marginTop: 14 }}>
                <b>선택한 상품이 없습니다.</b>
                <p style={{ margin: "6px 0 0", color: "var(--sub)", fontSize: 13 }}>
                  카드를 클릭해 선택한 뒤, 위의 <b>자세히 보기</b> 버튼을 눌러주세요.
                </p>
              </EmptySide>
            )}
          </SideCol>
        </Board>
      </Main>

      <Footer>
        <div style={{ maxWidth: 1320, margin: "0 auto" }}>
          © {new Date().getFullYear()} Re:Use — 중고와 새 삶을 이어주는 공간 ♻
        </div>
      </Footer>

      {/* ✅ 모달 */}
      {active && (
        <>
          <ModalBackdrop onClick={closeModal} />
          <ModalSheet role="dialog" aria-modal="true" aria-label={`${active.title} 상세`}>
            <ModalHeader>
              <h3 style={{ color: "#111" }}>{active.title}</h3>
              <div className="spacer" />
              <button onClick={closeModal}>닫기</button>
            </ModalHeader>

            {/* 기본 글자색을 검정으로 통일 */}
            <BodyForceBlack>
              <ModalBody style={{ color: "#111" }}>
                {/* 상품 요약 */}
                <section>
                  <h4 style={{ color: "#111" }}>요약</h4>
                  <p>
                    <b><Em>{active.title}</Em></b> — {active.location} · {active.timeAgo} · 상태 {active.condition}
                  </p>
                </section>
                {/* 가격 */}
                <section>
                  <h4 style={{ color: "#111" }}>가격</h4>
                  <p><b><Em>{priceKRW(active.price)}</Em></b></p>
                </section>
                {/* 내가 한 일 / 구현 포인트 */}
                <section>
                  <h4 style={{ color: "#111" }}>내가 한 일 / 구현 포인트</h4>
                  <ul>
                    <li><Em>이미지 업로드</Em> 및 썸네일 최적화</li>
                    <li>필터/정렬/검색 UI, 반응형 카드 그리드</li>
                    <li>안전 거래 가이드 및 에스크로 안내</li>
                  </ul>
                </section>
                {/* API 예시 */}
                <section>
                  <h4 style={{ color: "#111" }}>API 예시</h4>
                  <p>
                    <code><Em>GET</Em> /api/items/{'{id}'}</code> ·{" "}
                    <code><Em>PATCH</Em> /api/items/{'{id}'}</code>
                  </p>
                </section>
                {/* ===== 박성진 백엔드 요약 삽입 ===== */}
                <BackendSummary />
              </ModalBody>
            </BodyForceBlack>
          </ModalSheet>
        </>
      )}
    </Page>
  );
};

export default ReUsePage;
