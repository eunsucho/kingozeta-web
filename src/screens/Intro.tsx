import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Cta, Upper } from '../components/ui';
import { setState, useApp } from '../state/store';

// [색, x, y, z, 크기, 위상(초)] — 무대 가운데 기준 위치(px)
const CUBES: [string, number, number, number, number, number][] = [
  ['#8F7BE0', -128, -112, 40, 34, 0],
  ['#F0915A', 132, -30, 90, 28, 1.2],
  ['#6FA3E0', -136, 54, 110, 30, 2.1],
  ['#E26A6A', 120, 104, 20, 24, 0.6],
  ['#F6C84C', -70, -150, -40, 18, 1.7],
  ['#7CC46A', 82, -128, -60, 20, 2.6],
  ['#F08DB8', -150, -20, -80, 16, 3.1],
  ['#6FA3E0', 150, 54, -90, 16, 0.3],
  ['#8F7BE0', 40, 140, 60, 14, 1.9],
  ['#F0915A', -40, 150, -30, 12, 2.4],
];
const SPARKS: [number, number, number, number][] = [
  [-100, -60, 10, 0],
  [96, -96, 12, 0.8],
  [-60, 110, 8, 1.6],
  [140, 10, 9, 2.2],
  [10, -160, 8, 1.1],
];
// 면 밝기: 앞 · 뒤 · 오른쪽 · 왼쪽 · 위 · 아래
const SHADE = [1, 0.72, 0.86, 0.8, 1.14, 0.66];

function Cube({ color, size, glyph }: { color: string; size: number; glyph?: string }) {
  const h = size / 2;
  const faces = [
    `translateZ(${h}px)`,
    `rotateY(180deg) translateZ(${h}px)`,
    `rotateY(90deg) translateZ(${h}px)`,
    `rotateY(-90deg) translateZ(${h}px)`,
    `rotateX(90deg) translateZ(${h}px)`,
    `rotateX(-90deg) translateZ(${h}px)`,
  ];
  return (
    <span className="cube" style={{ width: size, height: size, margin: `${-h}px 0 0 ${-h}px` }}>
      {faces.map((t, i) => (
        <i key={i} style={{ transform: t, backgroundColor: color, filter: `brightness(${SHADE[i]})`, fontSize: size * 0.62 }}>
          {glyph}
        </i>
      ))}
    </span>
  );
}

/** 온보딩 3D 무대: 가운데 새싹, 뒤로 네 유형이 돌고, 큐브가 떠다닌다. 손가락·폰 기울기를 따라 무대가 기운다. */
function Stage() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || (matchMedia('(prefers-reduced-motion: reduce)').matches && !document.documentElement.classList.contains('motion-ok'))) return;
    let raf = 0;
    const tilt = (x: number, y: number) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty('--rx', `${(-y * 14).toFixed(2)}deg`);
        el.style.setProperty('--ry', `${(x * 20).toFixed(2)}deg`);
      });
    };
    const clamp = (v: number) => Math.max(-1, Math.min(1, v));
    const onPointer = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tilt(clamp(((e.clientX - r.left) / r.width) * 2 - 1), clamp(((e.clientY - r.top) / r.height) * 2 - 1));
    };
    const onOrient = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      tilt(clamp(e.gamma / 30), clamp((e.beta - 45) / 30));
    };
    const reset = () => tilt(0, 0);
    window.addEventListener('pointermove', onPointer);
    window.addEventListener('deviceorientation', onOrient);
    document.addEventListener('pointerleave', reset);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('deviceorientation', onOrient);
      document.removeEventListener('pointerleave', reset);
    };
  }, []);

  return (
    <div className="stage" ref={ref} aria-hidden>
      <div className="stage-tilt">
        <i className="stage-shadow" />
        <i className="stage-glow" />
        <img className="hero-char" src="img/intro-char.webp" alt="" />
        {CUBES.map(([c, x, y, z, size, d], i) => (
          <span key={i} className="cube-wrap" style={{ transform: `translate3d(${x}px, ${y}px, ${z}px)` }}>
            <span className="cube-float" style={{ animationDelay: `-${d}s`, animationDuration: `${4 + (i % 3)}s` }}>
              <span className="cube-spin" style={{ animationDelay: `-${d * 3}s`, animationDuration: `${8 + (i % 4) * 2}s`, animationDirection: i % 2 ? 'reverse' : 'normal' }}>
                <Cube color={c} size={size} />
              </span>
            </span>
          </span>
        ))}
        <span className="cube-wrap" style={{ transform: 'translate3d(96px, -128px, 130px)' }}>
          <span className="cube-float" style={{ animationDuration: '4.6s' }}>
            <span className="cube-spin slow">
              <Cube color="#FFFFFF" size={44} glyph="?" />
            </span>
          </span>
        </span>
        {SPARKS.map(([x, y, s, d], i) => (
          <span key={i} className="spark" style={{ transform: `translate3d(${x}px, ${y}px, 140px)`, width: s * 2, height: s * 2, margin: `${-s}px 0 0 ${-s}px`, animationDelay: `-${d}s` }} />
        ))}
      </div>
    </div>
  );
}

/** 온보딩 2~5장: 서비스가 해 주는 일. 그림은 기존 캐릭터·카드로 만든다 */
function SlideCourses() {
  return (
    <div className="ob-art">
      <img className="ob-char left" src="img/JM.webp" alt="" />
      <div className="ob-list">
        {[['1', '운영체제', '전공코어'], ['2', '데이터베이스개론', '전공코어'], ['3', '웹프로그래밍실습', '전공실험']].map(([n, t, c], i) => (
          <div key={n} className="ob-row" style={{ animationDelay: `${0.1 + i * 0.12}s` }}>
            <b>{n}</b>
            <span>{t}</span>
            <small>{c}</small>
          </div>
        ))}
      </div>
    </div>
  );
}

function SlideActivities() {
  return (
    <div className="ob-art">
      <div className="ob-tiles">
        {[['img/req-intern.svg', '인턴십', '#E8EDFA'], ['img/req-sanhak.svg', '산학협력', '#FBEFDC']].map(([src, t, bg], i) => (
          <div key={t} className="ob-tile" style={{ background: bg, animationDelay: `${0.1 + i * 0.15}s` }}>
            <img src={src} alt="" />
            <b>{t}</b>
          </div>
        ))}
      </div>
      <img className="ob-char right" src="img/GM.webp" alt="" />
    </div>
  );
}

function SlideRoadmap() {
  const terms = ['3-1', '3-2', '4-1', '4-2'];
  return (
    <div className="ob-art">
      <div className="ob-road">
        <div className="ob-steps">
          {terms.map((t, i) => (
            <span key={t} className={i === 0 ? 'on' : ''}>
              <i />
              {t}
            </span>
          ))}
        </div>
        <div className="ob-cards">
          {[['교과', '운영체제'], ['교과', '컴퓨터네트웍개론'], ['비교과', '해커톤']].map(([k, t], i) => (
            <div key={t} className={`ob-card${k === '비교과' ? ' act' : ''}`} style={{ animationDelay: `${0.1 + i * 0.12}s` }}>
              <small>{k}</small>
              <b>{t}</b>
            </div>
          ))}
        </div>
      </div>
      <img className="ob-char tiny" src="img/JS.webp" alt="" />
    </div>
  );
}

function SlideSeniors() {
  return (
    <div className="ob-art">
      <div className="ob-chat">
        <p className="me">4학년 1학기엔 뭘 들어야 해요?</p>
        <p className="sr">서버 쪽이 좋으면 분산컴퓨팅원론을 먼저 들어 봐요.</p>
      </div>
      <div className="ob-seniors">
        <Upper persona="industry" height={150} />
        <Upper persona="grad" height={150} />
      </div>
    </div>
  );
}

const SLIDES = [
  { art: <Stage />, title: '나는 어떤 SW 개발자일까요?', desc: '13문항으로 내 유형과 관심 분야를 알아봐요.' },
  { art: <SlideCourses />, title: '내 유형에 맞는\n교과를 추천해요', desc: '유형과 관심 분야를 바탕으로 들을 전공 과목을 순서대로 골라 줘요.' },
  { art: <SlideActivities />, title: '비교과 활동도\n함께 찾아 줘요', desc: '대회·프로젝트·인턴십까지 나에게 맞는 활동을 골라 줘요.' },
  { art: <SlideRoadmap />, title: '학기별 로드맵으로\n묶어 줘요', desc: '교과와 비교과를 학기마다 이어지는 계획으로 조합해 줘요.' },
  { art: <SlideSeniors />, title: '선배에게 물어보듯\n학교생활을 꾸려요', desc: '현직자·대학원생 선배와 대화하며 내 계획을 고쳐 나가요.' },
];

export default function Intro({ replay }: { replay?: boolean }) {
  const nav = useNavigate();
  const saved = useApp((s) => s.saved);
  const user = useApp((s) => s.user);
  const code = useApp((s) => s.participantCode);
  const [page, setPage] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  // 앱을 열면 저장한 플랜이 있는 사람은 홈으로. 마이 탭의 "서비스 소개 다시 보기"(replay)는 그대로 보여 준다
  if (saved && !replay) return <Navigate to="/home" replace />;

  return (
    <div className="screen flush" style={{ paddingTop: 'max(28px, env(safe-area-inset-top))' }}>
      <div
        className="ob-pager"
        ref={ref}
        onScroll={(e) => {
          const el = e.currentTarget;
          const i = Math.round(el.scrollLeft / el.clientWidth);
          if (i !== page) setPage(i);
        }}
      >
        {SLIDES.map((s, i) => (
          <section key={s.title} className={`ob-slide${i === page ? ' on' : ''}${i === 0 ? ' first' : ''}`}>
            {/* 첫 장은 질문을 캐릭터 위에 */}
            {i === 0 && <h1 className="h2 ob-title">{s.title}</h1>}
            <div className="ob-visual">{s.art}</div>
            {i !== 0 && <h1 className="h2 ob-title">{s.title}</h1>}
            <p className="ob-desc">{s.desc}</p>
          </section>
        ))}
      </div>
      <div className="dots" style={{ marginTop: 6 }}>
        {SLIDES.map((s, i) => (
          <i key={s.title} className={i === page ? 'on' : ''} />
        ))}
      </div>
      <Cta>
        {/* UT 참가자 코드 (선택). 채팅·추천 로그에 같이 남긴다 */}
        <input
          aria-label="참가자 코드 (선택)"
          placeholder="참가자 코드 (선택, 예: P01)"
          value={code}
          maxLength={20}
          autoCapitalize="characters"
          autoComplete="off"
          onChange={(e) => setState({ participantCode: e.target.value.trim().toUpperCase() })}
          style={{ width: '100%', height: 44, borderRadius: 14, border: '1px solid var(--line)', padding: '0 14px', fontSize: 15, marginBottom: 10, background: 'var(--surface)' }}
        />
        {user ? (
          <button className="btn btn-primary" onClick={() => nav(saved ? '/home' : '/onboard/grade')}>
            {saved ? '홈으로' : '시작하기'}
          </button>
        ) : (
          <>
            <button className="btn btn-primary" onClick={() => nav('/login?mode=signup')}>
              회원가입
            </button>
            <div style={{ height: 10 }} />
            <button className="btn btn-white" onClick={() => nav('/login?mode=login')}>
              로그인
            </button>
          </>
        )}
      </Cta>
    </div>
  );
}
