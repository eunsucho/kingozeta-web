// 백엔드 수집 데이터(76과목) + 웹 전용 정보 -> src/data/catalog.generated.json (+ 웹 전용 열 seed SQL)
// 사용: node scripts/build-catalog.mjs
// 입력(scripts/data): roadmap_2026_with_homepage.json, prereqs_2026_mapping.csv (origin/kyusung/crawler@1e582cf backend/db 사본), web-extra.json (예전 예시 카탈로그에서 뽑은 lean/tenK/subs/theory/why/short)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const D = (f) => path.join(root, 'scripts/data', f);
const roadmap = JSON.parse(fs.readFileSync(D('roadmap_2026_with_homepage.json'), 'utf8'));
const webExtra = JSON.parse(fs.readFileSync(D('web-extra.json'), 'utf8'));

// 과목명 정규화: 공백·특수문자 제거 (seed SQL 의 regexp_replace(name,'[^0-9A-Za-z가-힣]','','g') 와 동일)
const norm = (s) => s.replace(/[^0-9A-Za-z가-힣]/g, '').toLowerCase();

// 웹 과목명 -> DB 과목명. 정규화만으로는 안 맞는 이름 차이. 사람 확인 필요 (INTEGRATION_REPORT.md 참고).
const ALIAS = {
  컴퓨터네트웍개론: '컴퓨터네트워크개론', 객체지향설계: '객체지향설계및프로그래밍', 가상현실: '가상현실론',
  추천시스템: '추천시스템개론', 금융기계학습: '금융기계학습과인공지능', AI캡스톤: 'AI캡스톤디자인', AI윤리: '인공지능윤리',
  임베디드SW개론: '임베디드소프트웨어개론', 실시간시스템: '실시간시스템개론', 초연결네트워크: '초연결네트워크시스템',
  병렬컴퓨팅: '병렬컴퓨팅개론', ML을위한시스템: '머신러닝을위한시스템', SW분석: '보안을위한소프트웨어분석',
  '프로그램분석·컴파일러': '소프트웨어보안을위한프로그램분석및컴파일러기술', 해킹실습: '소프트웨어해킹실습',
  네트워크보안데이터모델링: '지능형네트워크보안데이터모델링', 헬스케어보안: '디지털헬스케어보안세미나',
  AI활용SW보안: 'AI를활용한소프트웨어보안', 정보보호를위한ML: '정보보호를위한기계학습기법의이해',
  AI및데이터기밀연산: 'AI및데이터기밀연산특론',
};

const CAT = { 기초필수: '전공코어 기초필수', 전공코어: '전공코어', 전공심화: '전공심화', 실험실습: '전공실험', 학석공통: '학석공통', 프로젝트: '프로젝트', 창업: '창업', 교양: '교양' };
const WEBCAT_TO_DB = { '전공코어 기초필수': '기초필수', 전공실험: '실험실습' };
const FIELD = { A: 'A', E: 'S', W: 'W', C: 'X', S: 'S', X: 'X' };
const OFFERED = { Yes: 'confirmed', No: 'not_offered', '': 'unconfirmed' };
const NO_CODE_ID = { '프로그래밍기초와실습(C)': 'cprog', '공학컴퓨터프로그래밍(C++)': 'cppprog', 컴퓨터공학세미나: 'cs_seminar' };

// ── 웹 과목 <-> DB 과목 매칭 ──
const byNorm = new Map();
for (const r of roadmap) byNorm.set(norm(r.name), [...(byNorm.get(norm(r.name)) ?? []), r]);
const pick = (cands, webCat) => cands.find((r) => r.category === (WEBCAT_TO_DB[webCat] ?? webCat)) ?? cands[0];
const webOf = new Map(); // DB row -> {extra, how}
const unmatchedWeb = [];
for (const w of webExtra) {
  let cands = byNorm.get(norm(w.name)), how = 'exact';
  if (!cands && ALIAS[w.name]) { cands = byNorm.get(norm(ALIAS[w.name])); how = 'alias'; }
  if (!cands) { unmatchedWeb.push(w); continue; }
  const row = pick(cands, w.cat);
  if (webOf.has(row)) { unmatchedWeb.push({ ...w, dup: true }); continue; }
  webOf.set(row, { w, how });
}

// ── id / term / field ──
const idOf = (r) => webOf.get(r)?.w.id ?? (r.course_code ? r.course_code.toLowerCase() : NO_CODE_ID[r.name]);
const idByCode = new Map(), idByName = new Map();
for (const r of roadmap) {
  const id = idOf(r);
  if (!id) throw new Error('id 없음: ' + r.name);
  if (r.course_code) idByCode.set(r.course_code, id);
  idByName.set(norm(r.name), [...(idByName.get(norm(r.name)) ?? []), { id, cat: r.category }]);
}
if (new Set(roadmap.map(idOf)).size !== roadmap.length) throw new Error('id 중복');

const termOf = (r) => {
  if (!r.roadmap_year) return { term: '4-1', unknown: true }; // 학년 정보 없음: 임시 값
  return { term: `${r.roadmap_year}-${r.roadmap_term || '1'}` };
};

// ── 선수과목 (연결 결정만) ──
function parseCsv(t) {
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n') { row.push(f); rows.push(row); row = []; f = ''; }
    else if (c !== '\r') f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  const [h, ...b] = rows;
  return b.filter((x) => x.length > 1).map((x) => Object.fromEntries(h.map((k, i) => [k, x[i] ?? ''])));
}
const prereqRows = parseCsv(fs.readFileSync(D('prereqs_2026_mapping.csv'), 'utf8'));
const pre = new Map(); const unresolvedPre = []; let linked = 0;
const resolve = (code, name) => idByCode.get(code) ?? (idByName.get(norm(name)) ?? [])[0]?.id;
for (const p of prereqRows) {
  if (p.decision !== '연결') continue;
  const cid = resolve(p.course_code, p.course_name), pid = resolve(p.prereq_code, p.prereq_name);
  if (!cid || !pid) { unresolvedPre.push(p); continue; }
  linked++;
  const a = pre.get(cid) ?? []; if (!a.includes(pid)) a.push(pid); pre.set(cid, a);
}

// ── 조립 ──
const firstSentence = (s) => (s.split(/(?<=[.다])\s/)[0] ?? '').slice(0, 70);
const fieldNotes = { webOnly: [], conflict: [] };
const courses = roadmap.map((r) => {
  const id = idOf(r), m = webOf.get(r), w = m?.w;
  const dbField = FIELD[r.field_main] ?? undefined, webField = w?.field;
  if (!dbField && webField) fieldNotes.webOnly.push(`${r.name}(${webField})`);
  if (dbField && webField && dbField !== webField) fieldNotes.conflict.push(`${r.name} DB=${dbField} 웹=${webField}`);
  const field = dbField ?? webField;
  const { term, unknown } = termOf(r);
  const c = { id, name: r.name, cat: CAT[r.category], term };
  if (field) c.field = field;
  if (w?.subs) c.subs = w.subs;
  if (w?.theory || r.modifier === 'theory') c.theory = true;
  if (w?.tenK) c.tenK = true;
  if (pre.has(id)) c.pre = pre.get(id);
  if (w?.lean) c.lean = w.lean;
  c.why = w?.why ?? (firstSentence(r.description) || `${r.name} 과목이에요.`);
  c.short = w?.short ?? r.name;
  c.offered = OFFERED[r.homepage_offered] ?? 'unconfirmed';
  if (r.course_code) c.courseCode = r.course_code;
  if (r.description) c.description = r.description;
  if (r.note.includes('학부생 추천 제외')) c.excludeFromRec = true;
  if (unknown) c.termUnknown = true;
  if (!w) c.webInfo = false; // why/short 는 자동 대체 문구
  return c;
});

// 선수과목 순환 검사
const adj = new Map(courses.map((c) => [c.id, c.pre ?? []]));
const state = new Map();
const dfs = (n, stack) => {
  if (state.get(n) === 2) return; if (state.get(n) === 1) throw new Error('선수과목 순환: ' + [...stack, n].join('>'));
  state.set(n, 1); for (const p of adj.get(n) ?? []) dfs(p, [...stack, n]); state.set(n, 2);
};
for (const c of courses) dfs(c.id, []);

fs.writeFileSync(path.join(root, 'src/data/catalog.generated.json'), JSON.stringify(courses, null, 1) + '\n');

// ── seed SQL: 웹 전용 열 채우기 (과목명 정규화 + 분류로 DB 행을 찾는다) ──
const q = (s) => (s == null ? 'null' : `'${String(s).replace(/'/g, "''")}'`);
const vals = [...webOf].map(([r, { w }]) =>
  `  (${q(norm(r.name))}, ${q(r.category)}, ${q(w.lean ?? null)}, ${w.tenK ? 'true' : 'false'}, ${w.subs ? `array[${w.subs.map(q).join(', ')}]::text[]` : 'null'}, ${q(w.why)}, ${q(w.short)})`);
const sql = `-- 웹 전용 정보(lean, ten_k, subs, why, short_text)를 courses 에 채운다. scripts/build-catalog.mjs 가 만든 파일이라 직접 고치지 않는다.
-- DB 과목명과 웹 과목명을 정규화(공백·특수문자 제거, 소문자)해 맞추고, 같은 이름이 둘이면 분류(category)로 구분한다.
-- 이름이 달라 별칭으로 맞춘 ${[...webOf.values()].filter((x) => x.how === 'alias').length}개도 DB 과목명 기준으로 들어 있다 (INTEGRATION_REPORT.md 참고).
-- 대상 행이 없으면 아무 것도 바꾸지 않는다. 여러 번 실행해도 결과가 같다.
do $$
begin
  if to_regclass('public.courses') is null then return; end if;
  update public.courses c
  set lean = v.lean, ten_k = v.ten_k, subs = v.subs, why = v.why, short_text = v.short_text
  from (values
${vals.join(',\n')}
  ) as v(norm_name, category, lean, ten_k, subs, why, short_text)
  where c.roadmap_version = '2026'
    and c.category = v.category
    and regexp_replace(lower(c.name), '[^0-9a-z가-힣]', '', 'g') = v.norm_name;
end $$;
`;
fs.writeFileSync(path.join(root, 'supabase/migrations/20261201000300_courses_web_extra_seed.sql'), sql);

// 보고용 요약
const summary = {
  total: courses.length, exact: [...webOf.values()].filter((x) => x.how === 'exact').length,
  alias: [...webOf].filter(([, x]) => x.how === 'alias').map(([r, x]) => `${x.w.name} -> ${r.name} (${r.category})`),
  webUnmatched: unmatchedWeb.map((w) => w.name),
  dbNotInWeb: roadmap.filter((r) => !webOf.has(r)).map((r) => `${r.name} (${r.category}${r.course_code ? ', ' + r.course_code : ''})`),
  noCode: roadmap.filter((r) => !r.course_code).map((r) => r.name),
  termUnknown: courses.filter((c) => c.termUnknown).map((c) => c.name),
  excluded: courses.filter((c) => c.excludeFromRec).map((c) => c.name),
  prereqLinked: linked, prereqRows: prereqRows.length, unresolvedPre: unresolvedPre.map((p) => `${p.course_name}<-${p.prereq_name}`),
  fieldNotes,
  offered: Object.fromEntries(['confirmed', 'unconfirmed', 'not_offered'].map((k) => [k, courses.filter((c) => c.offered === k).length])),
};
fs.writeFileSync(path.join(root, 'scripts/data/build-summary.json'), JSON.stringify(summary, null, 1) + '\n');
console.log(JSON.stringify(summary, null, 1));
