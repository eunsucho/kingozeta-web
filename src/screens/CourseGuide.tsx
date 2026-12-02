import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Cta, Icon, TopBar } from '../components/ui';
import { CATEGORY_ORDER, COURSE_BY_ID, type Category, type Course } from '../data/catalog';
import { FIELDS } from '../data/profiles';
import { AI_ENABLED, hasAiPlan, runAiPlan } from '../lib/aiPlan';
import { aiCourseRecs } from '../logic/aiPlan';
import { gradStatus, recommendCourses } from '../logic/plan';
import { displayName, useApp } from '../state/store';

const CAT_SHORT: Record<Category, string> = {
  '전공코어 기초필수': '기초필수',
  전공코어: '전공코어',
  전공심화: '전공심화',
  전공실험: '전공실험',
  학석공통: '학석공통',
  프로젝트: '프로젝트',
  창업: '창업',
  교양: '교양',
};


interface Seg {
  on: boolean;
  tone: 'base' | 'pick' | 'adv';
}

/** 칸 나눈 도넛: 채운 칸 = 들은 과목. 기초필수와 선택 칸을 다른 색으로 */
function Ring({ segs, label }: { segs: Seg[]; label: string }) {
  const done = segs.filter((s) => s.on).length;
  const full = done === segs.length;
  const r = 38;
  const c = 2 * Math.PI * r;
  const gap = segs.length > 1 ? 5 : 0;
  const len = c / segs.length - gap;
  return (
    <div className="ring">
      <svg width="104" height="104" viewBox="0 0 104 104" aria-hidden>
        <g transform="rotate(-90 52 52)">
          {segs.map((s, i) => (
            <circle
              key={i}
              cx="52"
              cy="52"
              r={r}
              fill="none"
              strokeWidth="12"
              strokeLinecap="butt"
              className={`seg ${s.on ? `on ${s.tone}` : 'off'}`}
              strokeDasharray={`${len} ${c - len}`}
              strokeDashoffset={-(i * (c / segs.length)) - gap / 2}
              style={{ animationDelay: `${i * 70}ms` }}
            />
          ))}
        </g>
      </svg>
      <div className="ring-c">
        {full ? (
          <span className="ring-ok">{Icon.check('#fff', 18)}</span>
        ) : (
          <b>
            {done}
            <small>/{segs.length}</small>
          </b>
        )}
      </div>
      <div className="ring-l">{label}</div>
    </div>
  );
}

/** 12 [2/3] 교과 가이드 — 추천 순위 · 과목명 · 분류 · 한 줄 이유 */
export default function CourseGuide() {
  const nav = useNavigate();
  const r = useApp((s) => s.result)!;
  const taken = useApp((s) => s.taken);
  const profile = useApp((s) => s.profile) ?? { entryYear: 24, grade: 3, semester: 1 as const };
  const [open, setOpen] = useState(false);
  const name = useApp((s) => displayName(s.user));
  // 라이브 모드: AI 1차 선택 결과를 그대로 보여 준다 (결과 화면에서 미리 시작해 둔 실행을 이어받는다)
  const ai = useApp((s) => s.ai);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (AI_ENABLED && !hasAiPlan()) runAiPlan({ fresh: retry > 0 }).catch(() => undefined);
  }, [retry]);
  // 기다리는 시간 표시 (무한 로딩처럼 보이지 않게)
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!AI_ENABLED || ai?.select) return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [ai?.select]);
  const waitSec = ai?.stageAt ? Math.max(0, Math.round((now - ai.stageAt) / 1000)) : 0;
  const ruleRecs = useMemo(() => (AI_ENABLED ? [] : recommendCourses(r, taken, profile)), [r, taken, profile]);
  const aiRecs = useMemo(() => (AI_ENABLED && ai?.select ? aiCourseRecs(ai.select, taken) : null), [ai?.select, taken]);
  const recs: { course: Course; rank: number; pre: ReturnType<typeof recommendCourses>[number]['pre']; why?: string }[] = AI_ENABLED ? aiRecs ?? [] : ruleRecs;
  const aiWaiting = AI_ENABLED && !aiRecs;
  const aiError = aiWaiting && ai?.error ? ai.error.message : null;
  const g = gradStatus(taken, profile.entryYear);

  const coreSegs: Seg[] = [
    ...Array.from({ length: g.basics.total }, (_, i) => ({ on: i < g.basics.done, tone: 'base' as const })),
    ...Array.from({ length: g.core.total }, (_, i) => ({ on: i < g.core.done, tone: 'pick' as const })),
  ];
  const tenKSegs: Seg[] = Array.from({ length: g.tenK.total }, (_, i) => ({ on: i < g.tenK.done, tone: 'pick' as const }));
  const advSegs: Seg[] = Array.from({ length: g.adv.total }, (_, i) => ({ on: i < g.adv.done, tone: 'adv' as const }));

  const takenByCat = CATEGORY_ORDER.map((cat) => ({ cat, list: taken.map((id) => COURSE_BY_ID[id]).filter((c): c is Course => !!c && c.cat === cat) })).filter((x) => x.list.length);

  return (
    <div className="screen flush">
      <TopBar title="교과목 가이드" right="2 / 3" />
      <div className="screen" style={{ gap: 14 }}>
        <div style={{ marginTop: 10 }}>
          {/* 교과는 Layer 2(분야·직무)로 고르므로 관심 분야로 부른다 */}
          <h1 className="h1">{`${FIELDS[r.field].name}에 관심 있는\n${name}님께 이 과목을 추천해요`}</h1>
        </div>

        <section className="card card-pad">
          <h2 className="h3" style={{ fontSize: 16, display: 'flex', alignItems: 'baseline', gap: 8 }}>
            졸업요건 충족현황
            <span className="sub" style={{ fontWeight: 500 }}>{profile.entryYear}학번 기준</span>
          </h2>
          <div className="rings">
            <Ring segs={coreSegs} label="전공코어" />
            <Ring segs={advSegs} label="전공심화" />
            {g.tenK.total > 0 && <Ring segs={tenKSegs} label="1만라인" />}
          </div>
          <div className="legend">
            {g.basics.total > 0 && <span><i className="base" />전공코어 기초필수</span>}
            <span><i className="pick" />{g.basics.total > 0 ? '전공코어 선택과목' : '전공코어'}</span>
            <span><i className="adv" />전공심화</span>
          </div>
        </section>

        <button className="card card-pad taken-toggle" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
          <span style={{ flex: 1, fontSize: 15, fontWeight: 700 }}>지금까지 들은 과목 <span className="sub" style={{ fontSize: 14, fontWeight: 500 }}>{taken.filter((id) => COURSE_BY_ID[id]).length}</span></span>
          <span style={{ transform: open ? 'rotate(180deg)' : undefined, transition: 'transform .25s', color: 'var(--sub)' }}>{Icon.down}</span>
        </button>
        {open && (
          <div className="taken-groups">
            {takenByCat.length === 0 && <p className="sub" style={{ padding: '0 4px' }}>아직 들은 전공과목이 없어요.</p>}
            {takenByCat.map(({ cat, list }) => (
              <section key={cat}>
                <div className="tg-label">{cat}</div>
                <div className="tg-grid">
                  {list.map((c, i) => (
                    <div className="tg-card" key={c.id} style={{ animationDelay: `${i * 40}ms` }}>
                      <b>{c.name}</b>
                      {c.tenK && <small>1만라인</small>}
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        <section className="card" style={{ padding: '4px 16px' }}>
          {aiWaiting && (
            <div className="rec-wait" role="status" aria-live="polite">
              {aiError ? (
                <>
                  <p>{aiError}</p>
                  <button className="btn btn-primary" style={{ width: 'auto', padding: '0 22px' }} onClick={() => setRetry((n) => n + 1)}>처음부터 다시</button>
                </>
              ) : (
                <>
                  <span className="rec-spin" aria-hidden />
                  <p>선배들이 나에게 맞는 과목을 고르고 있어요. 30초~1분쯤 걸려요.</p>
                  <small className="rec-wait-sub">{ai?.stage ? `${ai.stage} · ${waitSec}초` : '준비 중'}</small>
                  {waitSec >= 90 && (
                    <button className="btn btn-primary" style={{ width: 'auto', padding: '0 22px' }} onClick={() => setRetry((n) => n + 1)}>처음부터 다시</button>
                  )}
                </>
              )}
            </div>
          )}
          {recs.map(({ course: c, rank, pre, why }) => (
            <div className="rec" key={c.id}>
              <div className={`rank${rank <= 3 ? ' top' : ''}`}>{rank}</div>
              <div className="rec-body">
                <div className="rec-head">
                  <b>{c.name}</b>
                  <span className={`pill cat-${CAT_SHORT[c.cat]}`}>{CAT_SHORT[c.cat]}</span>
                  {c.tenK && <span className="pill tenk">1만라인</span>}
                </div>
                <p className="rec-why">{why ?? c.why}</p>
                {pre.map((p) => (
                  <div className="pre" key={p.id}>
                    <span className="k">선수</span>
                    <span className="n">{p.name}</span>
                    {p.status === 'listed' && <span className="up">↑ {p.rank}위에 있어요</span>}
                    {p.status === 'missing' && <span className="up">먼저 들어야 해요</span>}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>
      </div>
      <Cta>
        <button className="btn btn-primary" onClick={() => nav('/guide/activities')}>
          비교과 추천 보기
        </button>
      </Cta>
    </div>
  );
}
