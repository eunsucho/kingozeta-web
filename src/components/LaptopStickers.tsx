import type { ReactNode } from 'react';
import { COURSE_BY_ID } from '../data/catalog';
import type { PlanItem, SeniorPlan } from '../logic/plan';

// ── 스티커 아이콘 (24 그리드, 흰 선) ──
const I: Record<string, ReactNode> = {
  gear: <><circle cx="12" cy="12" r="3.2" /><path d="M12 2.8v2.6M12 18.6v2.6M2.8 12h2.6M18.6 12h2.6M5.5 5.5l1.8 1.8M16.7 16.7l1.8 1.8M5.5 18.5l1.8-1.8M16.7 7.3l1.8-1.8" /></>,
  db: <><ellipse cx="12" cy="6" rx="7" ry="2.8" /><path d="M5 6v12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V6M5 12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8" /></>,
  globe: <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.6 2.4 2.6 14.6 0 17M12 3.5c-2.6 2.4-2.6 14.6 0 17" /></>,
  chip: <><rect x="6.5" y="6.5" width="11" height="11" rx="2" /><path d="M9.5 3v3.5M14.5 3v3.5M9.5 17.5V21M14.5 17.5V21M3 9.5h3.5M3 14.5h3.5M17.5 9.5H21M17.5 14.5H21" /></>,
  brain: <><path d="M9 4.5a3 3 0 0 0-3 3 3 3 0 0 0-1.5 5.4A3 3 0 0 0 9 18a2.5 2.5 0 0 0 3 1.5V5a2.5 2.5 0 0 0-3-.5zM15 4.5a3 3 0 0 1 3 3 3 3 0 0 1 1.5 5.4A3 3 0 0 1 15 18a2.5 2.5 0 0 1-3 1.5" /></>,
  eye: <><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="3" /></>,
  chart: <><path d="M4 20V4M4 20h16" /><path d="M8 16v-4M12 16V8M16 16v-6" /></>,
  shield: <><path d="M12 3l7.5 3v5.5c0 4.6-3.2 8-7.5 9.5-4.3-1.5-7.5-4.9-7.5-9.5V6z" /><path d="M8.8 12l2.2 2.2 4.2-4.4" /></>,
  lock: <><rect x="5" y="10.5" width="14" height="9.5" rx="2" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.2v2.2" /></>,
  bug: <><rect x="7.5" y="7.5" width="9" height="12" rx="4.5" /><path d="M12 7.5V4.5M9 5l1.4 2.2M15 5l-1.4 2.2M7.5 11H4M7.5 15H4.5M16.5 11H20M16.5 15h3" /></>,
  code: <><rect x="3" y="4.5" width="18" height="15" rx="2.5" /><path d="M3 8.5h18M9.5 12.5 7.5 14.5l2 2M14.5 12.5l2 2-2 2" /></>,
  palette: <><path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.4 0 1.8-1 1.3-2-.6-1.1.1-2.3 1.4-2.3h2.3a3.5 3.5 0 0 0 3.5-3.5C20.5 7.4 16.7 3.5 12 3.5z" /><circle cx="8" cy="11" r="1" /><circle cx="11" cy="7.5" r="1" /><circle cx="15.5" cy="8.5" r="1" /></>,
  atom: <><circle cx="12" cy="12" r="1.6" /><ellipse cx="12" cy="12" rx="9" ry="3.6" /><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(60 12 12)" /><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(120 12 12)" /></>,
  rocket: <><path d="M12 3c3.5 2.5 5 6.5 4.5 11.5h-9C7 9.5 8.5 5.5 12 3z" /><circle cx="12" cy="9.5" r="1.8" /><path d="M7.5 14.5 5 18h4M16.5 14.5 19 18h-4M10.5 18.5 12 21l1.5-2.5" /></>,
  book: <><path d="M4.5 5.5A2 2 0 0 1 6.5 3.5H19.5v15H6.5a2 2 0 0 0-2 2z" /><path d="M4.5 20.5a2 2 0 0 0 2 1H19.5v-3" /></>,
  trophy: <><path d="M7.5 4h9v4.5a4.5 4.5 0 0 1-9 0z" /><path d="M7.5 6H4.5a3 3 0 0 0 3 4M16.5 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20.5h7M9.5 17h5" /></>,
  briefcase: <><rect x="3.5" y="7.5" width="17" height="12" rx="2.2" /><path d="M9 7.5V5.5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5.5v2M3.5 12.5h17" /></>,
  flask: <><path d="M9.5 3.5h5M10.5 3.5v6L5 18.5a1.5 1.5 0 0 0 1.3 2.2h11.4a1.5 1.5 0 0 0 1.3-2.2L13.5 9.5v-6" /><path d="M7.5 15h9" /></>,
  star: <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z" />,
  handshake: <><path d="M3 11.5 7 8l3 1 3-2 4 1.5 4 3.5" /><path d="M7 8v6l4 3.5 2-1 2 1.5 2-2.5 1-3.5M11 13l2 1.5M9.5 15l2 1.5" /></>,
  tree: <><circle cx="12" cy="5.5" r="2" /><circle cx="6.5" cy="17.5" r="2" /><circle cx="17.5" cy="17.5" r="2" /><path d="M12 7.5v4M12 11.5l-5 4M12 11.5l5 4" /></>,
};

const ICON_BY_ID: Record<string, string> = {
  os: 'gear', sysprog: 'gear', sysprog_lab: 'gear', mlsys: 'gear',
  db: 'db', db_proj: 'db',
  net: 'globe', net_proj: 'globe', hyper: 'globe', dist: 'globe',
  emb: 'chip', emb_proj: 'chip', logic: 'chip', arch: 'chip', multicore: 'chip', parallel: 'chip', rts: 'chip',
  ai_intro: 'brain', ml: 'brain', dnn: 'brain', rl: 'brain', genai: 'brain', ai_proj: 'brain', ai_capstone: 'brain', ai_ethics: 'brain', prob: 'chart',
  cv: 'eye', bigdata: 'chart', finml: 'chart', vis: 'chart', recsys: 'chart',
  infosec: 'shield', syssec: 'shield', netsec: 'shield', netsecdata: 'shield', healthsec: 'shield',
  privcomp: 'lock', mlsec: 'lock', aisec: 'lock',
  hacking: 'bug', offsec: 'bug', swanal: 'bug', proganal: 'bug',
  web: 'code', mobile: 'code', java: 'code', oop: 'code', se: 'code', pl: 'code', compiler: 'code', oss: 'code',
  automata: 'tree', ds: 'tree', algo: 'tree', ps: 'tree',
  graphics: 'palette', vr: 'palette', sim: 'palette', hci: 'palette',
  quantum: 'atom', capstone: 'rocket',
  hackathon: 'trophy', sw_contest: 'trophy', ai_comp: 'trophy', ai_intro_comp: 'trophy', ctf: 'trophy', icpc: 'trophy', maker: 'trophy', paper_contest: 'trophy',
  intern_co: 'briefcase', req_intern: 'briefcase',
  intern_lab: 'flask', research_club: 'flask', paper_repro: 'flask',
  sanhak_co: 'handshake', sanhak_free: 'handshake', req_sanhak: 'handshake',
  startup: 'rocket', toy: 'star', oss_contrib: 'star',
};

/** 분야별 스티커 색 */
const FIELD_COLOR: Record<string, [string, string]> = {
  A: ['#8F7BE0', '#6B55C6'],
  S: ['#5B8FE0', '#3D6CC0'],
  W: ['#F0915A', '#D86E35'],
  X: ['#E26A6A', '#C04B4B'],
  none: ['#4B5260', '#30353F'],
  act: ['#6FAE4F', '#4F8A3A'],
  gold: ['#F2B84B', '#D99A22'],
};
const SHAPES = ['circle', 'squircle', 'hex', 'pill', 'badge', 'star'] as const;
type Shape = (typeof SHAPES)[number];

/** 이미지 생성으로 만든 스티커 (public/img/stickers/{id}-{버전}.webp). 없으면 SVG 스티커로 */
const STICKER_IMG: Record<string, number[]> = {
  os: [1, 2], db: [1, 2], se: [1, 2], pl: [1, 2], ai_intro: [1, 2], net: [1, 2], ml: [1, 2],
  hackathon: [1, 2], sw_contest: [1, 2], ctf: [1, 2], ai_comp: [1, 2], icpc: [1, 2],
};

/** 스티커 이미지 가로/세로 비 */
const ASPECT: Record<string, number> = {
  'ai_comp-1': 0.98, 'ai_comp-2': 2.98, 'ai_intro-1': 3.08, 'ai_intro-2': 0.99, 'ctf-1': 2.32, 'ctf-2': 0.69, 'db-1': 0.69, 'db-2': 3.08,
  'hackathon-1': 1.82, 'hackathon-2': 1.56, 'icpc-1': 0.98, 'icpc-2': 1.97, 'ml-1': 2.83, 'ml-2': 0.97, 'net-1': 2.37, 'net-2': 3.43,
  'os-1': 2.57, 'os-2': 0.97, 'pl-1': 0.96, 'pl-2': 0.99, 'se-1': 2.83, 'se-2': 2.67, 'sw_contest-1': 0.89, 'sw_contest-2': 2.35,
};

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

function stickerOf(it: PlanItem) {
  const h = hash(it.id);
  const act = it.kind === 'activity';
  const field = act ? undefined : COURSE_BY_ID[it.id]?.field;
  const colors = act ? (ICON_BY_ID[it.id] === 'trophy' ? FIELD_COLOR.gold : FIELD_COLOR.act) : FIELD_COLOR[field ?? 'none'];
  // 과목 스티커 모양: 원·둥근 네모·육각형이 주로, 이름표(알약)는 가끔
  const COURSE_SHAPES: Shape[] = ['circle', 'squircle', 'hex', 'circle', 'hex', 'pill'];
  const shape: Shape = act ? (ICON_BY_ID[it.id] === 'trophy' ? 'star' : 'badge') : COURSE_SHAPES[h % COURSE_SHAPES.length];
  const tone = (h >> 4) % 3; // 0 기본 · 1 밝게 · 2 진하게
  const mix = (hex: string, t: number) => {
    const n = parseInt(hex.slice(1), 16);
    const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(t > 0 ? v + (255 - v) * t : v * (1 + t)));
    return `#${ch.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
  };
  const shift = tone === 1 ? 0.18 : tone === 2 ? -0.14 : 0;
  return { icon: ICON_BY_ID[it.id] ?? (act ? 'star' : 'book'), colors: [mix(colors[0], shift), mix(colors[1], shift)] as [string, string], shape, h };
}

/** 짧은 이름 (스티커 글씨) */
const short = (name: string) => (name.length > 7 ? `${name.slice(0, 6)}…` : name);

/** 전용 스티커가 없는 과목·활동은 같은 계열의 생성 스티커로 대신한다 (아이콘 분류 기준) */
const FALLBACK: Record<string, string[]> = {
  gear: ['os-1', 'os-2'], chip: ['os-2', 'os-1', 'net-1'], globe: ['net-1', 'net-2'], db: ['db-1', 'db-2'],
  code: ['pl-1', 'se-1', 'pl-2'], tree: ['pl-2', 'icpc-2', 'se-2'], book: ['pl-1', 'se-1'],
  brain: ['ai_intro-1', 'ai_intro-2', 'ml-2'], eye: ['ai_intro-1', 'ai_intro-2'], chart: ['ml-1', 'ml-2'], atom: ['ml-2', 'ai_intro-2'],
  shield: ['ctf-2', 'ctf-1'], lock: ['ctf-2', 'os-2'], bug: ['ctf-1', 'ctf-2'], palette: ['se-1', 'hackathon-1'],
  rocket: ['hackathon-2', 'hackathon-1'], star: ['hackathon-1', 'sw_contest-2'],
  trophy: ['sw_contest-1', 'sw_contest-2', 'icpc-1', 'icpc-2', 'ai_comp-1', 'ai_comp-2', 'hackathon-1'],
  briefcase: ['se-1', 'net-2'], flask: ['ml-1', 'ai_comp-1', 'ai_intro-2'], handshake: ['se-2', 'pl-1'],
};

/** 이 항목에 붙일 스티커 이미지 파일 (같은 노트북 안에서는 겹치지 않게 고른다) */
function stickerFile(it: PlanItem, used: Set<string>): string {
  const own = STICKER_IMG[it.id]?.map((v) => `${it.id}-${v}`);
  const list = own ?? FALLBACK[ICON_BY_ID[it.id] ?? (it.kind === 'activity' ? 'star' : 'book')] ?? FALLBACK.book;
  const start = hash(it.key) % list.length;
  const order = [...list.slice(start), ...list.slice(0, start)];
  const pick = order.find((f) => !used.has(f)) ?? order[0];
  used.add(pick);
  return pick;
}

function Sticker({ it, size, file }: { it: PlanItem; size: number; file?: string }) {
  if (file) {
    // 가로로 긴 로고 스티커와 정사각 배지가 비슷한 면적이 되도록
    const a = Math.sqrt(ASPECT[file] ?? 1);
    const s = size * 0.92;
    return <img className="stk-img" src={`img/stickers/${file}.webp`} alt="" width={Math.round(s * a)} height={Math.round(s / a)} />;
  }
  const { icon, colors, shape } = stickerOf(it);
  const [c1, c2] = colors;
  const id = `g${hash(it.key)}`;
  const body: Record<Shape, ReactNode> = {
    circle: <circle cx="50" cy="50" r="42" />,
    squircle: <rect x="9" y="9" width="82" height="82" rx="26" />,
    hex: <path d="M50 6 88 28v44L50 94 12 72V28z" />,
    pill: <rect x="4" y="22" width="92" height="56" rx="28" />,
    badge: <path d="M50 6l11 9 14-2 4 13 12 8-5 13 5 13-12 8-4 13-14-2-11 9-11-9-14 2-4-13-12-8 5-13-5-13 12-8 4-13 14 2z" />,
    star: <path d="M50 4l12.5 26.5 29 3.5-21.5 20 6 28.5L50 68 23.9 82.5l6-28.5L8.5 34l29-3.5z" />,
  };
  const pill = shape === 'pill';
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className="stk-svg" aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={c1} />
          <stop offset="1" stopColor={c2} />
        </linearGradient>
      </defs>
      {/* 흰 테두리(다이컷) → 색 면 */}
      <g fill="#fff" stroke="#fff" strokeWidth="10" strokeLinejoin="round">{body[shape]}</g>
      <g fill={`url(#${id})`}>{body[shape]}</g>
      <g transform={pill ? 'translate(12 38) scale(1)' : 'translate(29 22) scale(1.75)'} fill="none" stroke="#fff" strokeWidth={pill ? 2.2 : 1.9} strokeLinecap="round" strokeLinejoin="round">
        {I[stickerOf(it).icon] ?? I[icon]}
      </g>
      {pill ? (
        <text x="63" y="56" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff" fontFamily="'Noto Sans KR', sans-serif">
          {short(it.name).slice(0, 5)}
        </text>
      ) : (
        <text x="50" y={shape === 'star' ? 70 : 76} textAnchor="middle" fontSize="11" fontWeight="800" fill="#fff" fontFamily="'Noto Sans KR', sans-serif">
          {short(it.name)}
        </text>
      )}
    </svg>
  );
}

/** 뚜껑 위 스티커 자리 (x%, y%, 크기, 기울기) — 가운데 로고는 비워 둔다 */
const SLOTS: [number, number, number, number][] = [
  [16, 24, 80, -12], [80, 22, 78, 10], [20, 76, 76, 8], [79, 76, 80, -8],
  [46, 15, 63, 6], [50, 89, 62, -5], [23, 50, 60, -6], [77, 49, 64, 9],
  [8, 50, 59, 18], [92, 48, 59, -16], [50, 86, 56, 4], [28, 8, 54, -20],
  [66, 10, 56, 12], [90, 88, 54, 20], [10, 90, 54, -10], [56, 34, 49, -4],
];

/**
 * 내 플랜 진행도: 노트북 뚜껑 뒷면에 스티커를 붙여 간다.
 * 과목·활동을 하나 끝낼 때마다 그 과목에 맞는 스티커가 한 장씩 붙는다.
 */
export function LaptopStickers({ plan, checks }: { plan: SeniorPlan; checks: Record<string, boolean> }) {
  const items = plan.semesters.flatMap((s) => s.items);
  const stuck = items.filter((i) => checks[i.key]);
  const left = items.length - stuck.length;

  return (
    <section className="lap-card">
      <div className="lap-head">
        <div>
          <span className="sub">내 노트북</span>
          <b className="lap-big">
            스티커 {stuck.length}
            <small> / {items.length}</small>
          </b>
        </div>
        <span className="lap-note">{left ? `${left}장 더 붙이면 졸업 준비 끝` : '노트북을 꽉 채웠어요!'}</span>
      </div>
      <div className="laptop">
        <div className="lid">
          <span className="lid-logo" aria-hidden>
            <svg viewBox="0 0 40 40" width="36" height="36">
              {/* 은행잎 로고 */}
              <path d="M20 35V22M20 22 7.5 10.5A17 17 0 0 1 19 6l1 4 1-4a17 17 0 0 1 11.5 4.5z" fill="rgba(190,230,140,.22)" stroke="rgba(255,255,255,.6)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          {stuck.length === 0 && <p className="lid-empty">과목이나 활동을 완료하면 스티커가 붙어요</p>}
          {(() => {
            const used = new Set<string>();
            return stuck.slice(0, SLOTS.length).map((it, i) => {
              const [x, y, size, rot] = SLOTS[i];
              return (
                <span key={it.key} className="stk" style={{ left: `${x}%`, top: `${y}%`, ['--r' as string]: `${rot}deg`, animationDelay: `${Math.min(i, 6) * 60}ms` }} title={it.name}>
                  <Sticker it={it} size={size} file={stickerFile(it, used)} />
                </span>
              );
            });
          })()}
          {stuck.length > SLOTS.length && <span className="lid-more">+{stuck.length - SLOTS.length}</span>}
        </div>
        <div className="lap-base" />
      </div>
    </section>
  );
}
