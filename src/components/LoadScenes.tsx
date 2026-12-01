// 로딩 장면: 새 그림을 만들지 않고 기존 캐릭터(선배 · 유형 · 새싹)에 소품·배치·모션을 더해 만든다.
import type { ReactNode } from 'react';
import { SENIORS, type Persona, type TypeCode } from '../data/profiles';

const Senior = ({ p, h, cls = '' }: { p: Persona; h: number; cls?: string }) => (
  <span className={`ls-senior ${cls}`} style={{ height: h, width: Math.round((h * 170) / 292) }}>
    <img src={SENIORS[p].img} alt="" style={{ width: '100%' }} />
  </span>
);
const Sprout = ({ w, cls = '' }: { w: number; cls?: string }) => <img className={`ls-img ${cls}`} src="img/intro-char.webp" alt="" style={{ width: w }} />;
const TypeChar = ({ code, h, cls = '' }: { code: TypeCode; h: number; cls?: string }) => <img className={`ls-img ${cls}`} src={`img/${code}.webp`} alt="" style={{ height: h }} />;

// ── 소품 (SVG) ──
const Magnifier = () => (
  <svg width="70" height="70" viewBox="0 0 64 64" fill="none"><circle cx="26" cy="26" r="17" fill="#ffffff" fillOpacity=".55" stroke="#4b5260" strokeWidth="6" /><path d="M39 39l16 16" stroke="#4b5260" strokeWidth="8" strokeLinecap="round" /></svg>
);
const Envelope = () => (
  <svg width="74" height="56" viewBox="0 0 74 56" fill="none"><rect x="2" y="4" width="70" height="50" rx="8" fill="#fff" stroke="#d5d8de" strokeWidth="2" /><path d="M4 8l33 24L70 8" stroke="#c9ccd3" strokeWidth="3" fill="none" /><path d="M37 22c-5-6-1-11 5-9 1 5-1 8-5 9z" fill="#7cc46a" /></svg>
);
const Paper = () => (
  <svg width="70" height="84" viewBox="0 0 70 84" fill="none"><rect x="2" y="2" width="66" height="80" rx="8" fill="#fff" stroke="#d5d8de" strokeWidth="2" /><rect x="12" y="16" width="44" height="5" rx="2.5" fill="#c9ccd3" /><rect x="12" y="28" width="36" height="5" rx="2.5" fill="#dfe2e8" /><rect x="12" y="40" width="40" height="5" rx="2.5" fill="#dfe2e8" /><rect x="12" y="52" width="28" height="5" rx="2.5" fill="#dfe2e8" /></svg>
);
const Pencil = () => (
  <svg width="64" height="18" viewBox="0 0 64 18" fill="none"><rect x="10" y="3" width="46" height="12" rx="2" fill="#f6c84c" /><path d="M10 3L1 9l9 6z" fill="#f2d7b0" /><rect x="56" y="3" width="7" height="12" rx="2" fill="#f08db8" /></svg>
);
const Plane = () => (
  <svg width="46" height="40" viewBox="0 0 46 40" fill="none"><path d="M2 18L44 2 30 38l-8-14z" fill="#fff" stroke="#c9ccd3" strokeWidth="2" strokeLinejoin="round" /><path d="M22 24L44 2" stroke="#c9ccd3" strokeWidth="2" /></svg>
);
const Phone = ({ children }: { children: ReactNode }) => (
  <div className="ls-phone">
    <i className="ls-notch" />
    <div className="ls-screen">{children}</div>
  </div>
);
const Bubble = ({ children, cls }: { children: ReactNode; cls: string }) => <div className={`ls-bubble ${cls}`}>{children}</div>;
const Book = () => (
  <svg width="34" height="26" viewBox="0 0 34 26" fill="none"><rect x="2" y="14" width="30" height="9" rx="2" fill="#6fa3e0" /><rect x="4" y="6" width="26" height="9" rx="2" fill="#f0915a" /><rect x="6" y="0" width="22" height="7" rx="2" fill="#7cc46a" /></svg>
);
const Laptop = () => (
  <svg width="36" height="26" viewBox="0 0 36 26" fill="none"><rect x="5" y="1" width="26" height="17" rx="3" fill="#4b5260" /><rect x="8" y="4" width="20" height="11" rx="1.5" fill="#9fc0ee" /><rect x="1" y="19" width="34" height="5" rx="2.5" fill="#c9ccd3" /></svg>
);
const Cal = () => (
  <svg width="30" height="28" viewBox="0 0 30 28" fill="none"><rect x="1" y="3" width="28" height="24" rx="4" fill="#fff" stroke="#d5d8de" strokeWidth="2" /><rect x="1" y="3" width="28" height="7" rx="3" fill="#e26a6a" /><circle cx="9" cy="17" r="2" fill="#c9ccd3" /><circle cx="15" cy="17" r="2" fill="#c9ccd3" /><circle cx="21" cy="17" r="2" fill="#4a6fd8" /></svg>
);
const Trophy = () => (
  <svg width="40" height="42" viewBox="0 0 40 42" fill="none"><path d="M10 4h20v10a10 10 0 0 1-20 0z" fill="#f6c84c" /><path d="M10 8H4a6 6 0 0 0 6 8M30 8h6a6 6 0 0 1-6 8" stroke="#f6c84c" strokeWidth="3" fill="none" /><rect x="17" y="24" width="6" height="8" fill="#e0b23a" /><rect x="11" y="32" width="18" height="6" rx="2" fill="#c99a2e" /></svg>
);
const Flag = ({ c }: { c: string }) => (
  <svg width="26" height="34" viewBox="0 0 26 34" fill="none"><path d="M4 2v30" stroke="#8a8e99" strokeWidth="3" strokeLinecap="round" /><path d="M5 3h17l-4 6 4 6H5z" fill={c} /></svg>
);

/** 분석 로딩 3장면 · 선배 로딩 5장면 */
export function analyzeScenes(code: TypeCode): ReactNode[] {
  return [
    // 유형 분석: 내 유형 캐릭터 옆에서 사분면 타일 중 하나가 빛난다
    <div className="ls" key="a1">
      <div className="ls-quad">
        {['#F0915A', '#8F7BE0', '#7CC46A', '#6FA3E0'].map((c, i) => (
          <i key={c} style={{ background: c, animationDelay: `${i * 0.25}s` }} />
        ))}
      </div>
      <TypeChar code={code} h={170} cls="ls-left bob" />
    </div>,
    // 로드맵: 새싹이 깃발 꽂힌 길을 따라 올라간다
    <div className="ls" key="a2">
      <svg className="ls-road" viewBox="0 0 280 280" fill="none"><path d="M40 250 C 120 240, 60 170, 150 160 S 250 100, 220 40" stroke="#ffffff" strokeWidth="26" strokeLinecap="round" /><path d="M40 250 C 120 240, 60 170, 150 160 S 250 100, 220 40" stroke="#d5d8de" strokeWidth="3" strokeDasharray="8 10" /></svg>
      <span className="ls-at" style={{ left: 128, top: 112 }}><Flag c="#8F7BE0" /></span>
      <span className="ls-at" style={{ left: 196, top: 70 }}><Book /></span>
      <span className="ls-at" style={{ left: 208, top: 6 }}><Flag c="#E26A6A" /></span>
      <Sprout w={110} cls="ls-climb" />
    </div>,
    // 비교과: 새싹 주위로 트로피·노트북·깃발이 떠다닌다
    <div className="ls" key="a3">
      <span className="ls-at float" style={{ left: 30, top: 34 }}><Trophy /></span>
      <span className="ls-at float d1" style={{ left: 200, top: 40 }}><Laptop /></span>
      <span className="ls-at float d2" style={{ left: 214, top: 150 }}><Flag c="#4A6FD8" /></span>
      <TypeChar code={code} h={180} cls="ls-center bob" />
    </div>,
  ];
}

export function seniorScenes(main: Persona): ReactNode[] {
  const other: Persona = main === 'industry' ? 'grad' : 'industry';
  return [
    // 선배를 찾는 중: 새싹이 돋보기로 두 선배 카드를 살핀다
    <div className="ls" key="s1">
      <div className="ls-card c1"><Senior p="industry" h={92} /></div>
      <div className="ls-card c2"><Senior p="grad" h={92} /></div>
      <span className="ls-at ls-mag"><Magnifier /></span>
      <Sprout w={112} cls="ls-left-low bob" />
    </div>,
    // 연락이 닿음: 휴대폰 화면 속 선배가 손을 흔든다
    <div className="ls" key="s2">
      <Phone>
        <Senior p={main} h={150} cls="wave" />
      </Phone>
      <span className="ls-signal" />
      <Sprout w={96} cls="ls-right-low bob" />
    </div>,
    // 내 정보를 받음: 편지가 날아와 선배 손에 닿는다
    <div className="ls" key="s3">
      <span className="ls-at ls-fly"><Envelope /></span>
      <Senior p={main} h={220} cls="ls-center" />
    </div>,
    // 고민 중: 두 선배 위로 생각 풍선
    <div className="ls" key="s4">
      <Bubble cls="b1"><Book /></Bubble>
      <Bubble cls="b2"><Laptop /></Bubble>
      <Bubble cls="b3"><Cal /></Bubble>
      <div className="ls-duo">
        <Senior p={main} h={168} cls="tilt-l" />
        <Senior p={other} h={168} cls="tilt-r" />
      </div>
    </div>,
    // 답장을 씀: 종이에 연필이 움직이고 종이비행기가 날아간다
    <div className="ls" key="s5">
      <Senior p={main} h={200} cls="ls-left" />
      <span className="ls-at" style={{ left: 160, top: 130 }}><Paper /></span>
      <span className="ls-at ls-write" style={{ left: 180, top: 150 }}><Pencil /></span>
      <span className="ls-at ls-plane"><Plane /></span>
    </div>,
  ];
}
