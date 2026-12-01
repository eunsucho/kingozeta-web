import { useState } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { SemesterDeck } from '../components/SemesterDeck';
import { Avatar, BranchLine, Cta, Icon, TopBar, Upper } from '../components/ui';
import { SENIORS, type Persona } from '../data/profiles';
import { OFFER_UNCERTAIN_NOTICE, type SeniorPlan } from '../logic/plan';
import { missingDetails, runAiPlan } from '../lib/aiPlan';
import { useApp } from '../state/store';

/** 학기별 길 (15 개요 · 홈 플랜 탭에서 같이 씀) */
export function PlanPath({ plan, checks, onCheck, compact }: { plan: SeniorPlan; checks?: Record<string, boolean>; onCheck?: (key: string) => void; compact?: boolean }) {
  const other: Persona = plan.main === 'industry' ? 'grad' : 'industry';
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
      {plan.semesters.map((s, si) => (
        <section key={s.term}>
          <div className="sem-head">
            <i className={`sem-dot${si === 0 ? ' now' : ''}`} />
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--why)' }}>{s.label}</span>
            {si === 0 && <span className="sub" style={{ fontSize: 12, fontWeight: 500 }}>지금</span>}
          </div>
          {!compact && <h3 className="sem-title">{s.title}</h3>}
          {s.offerNotice && <p className="note-s">{OFFER_UNCERTAIN_NOTICE}</p>}
          {!compact && s.summary && <p className="sub" style={{ margin: '0 0 8px' }}>{s.summary}</p>}
          <div className="card" style={{ padding: '6px 16px', border: '1px solid var(--line)' }}>
            {s.items.map((it) => (
              <div className="pitem" key={it.key}>
                <div className="nm">
                  {onCheck && (
                    <button className={`todo-row${checks?.[it.key] ? ' on' : ''}`} style={{ width: 'auto', padding: 0 }} onClick={() => onCheck(it.key)} aria-label={`${it.name} 완료`}>
                      <span className="box">{checks?.[it.key] && Icon.check('#fff', 12)}</span>
                    </button>
                  )}
                  <span>{it.name}</span>
                  <small>{it.tag}</small>
                </div>
                {!compact && <p className="why">{it.why}</p>}
                {!compact && it.prereqNotice && <p className="note-s">{it.prereqNotice}</p>}
                {!compact && it.shared === false && !it.alt && <p className="sub" style={{ fontSize: 12 }}>{SENIORS[plan.main].short}만 추천</p>}
                {!compact && it.alt && (
                  <div className={`branch p-${other}`}>
                    <BranchLine />
                    <div className="alt">
                      <div className="who">
                        <Avatar persona={other} size={18} />
                        {SENIORS[other].name}라면
                      </div>
                      <b className="alt-name">{it.alt.name}</b>
                      <p className="why">{it.alt.why}</p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
          {!compact && s.otherOnly?.length ? <p className="note-s">{SENIORS[other].name}는 {s.otherOnly.map((x) => x.name).join(', ')}도 추천했어요.</p> : null}
        </section>
      ))}
    </div>
  );
}

/** 화면 전환을 View Transition으로 이어 붙인다 (지원 안 하는 브라우저는 그냥 이동) */
export function morph(go: () => void) {
  const d = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches && !document.documentElement.classList.contains('motion-ok');
  if (!d.startViewTransition || reduce) return go();
  d.startViewTransition(() => flushSync(go));
}

/** 15 두 선배 개요 — Figma 히어로는 그대로, 아래 학기 길은 채팅과 같은 카드로 옆으로 넘긴다 */
export default function SeniorOverview() {
  const nav = useNavigate();
  const plan = useApp((s) => s.plan)!;
  const r = useApp((s) => s.result)!;
  const ai = useApp((s) => s.ai);
  const [page, setPage] = useState(0);
  const main = SENIORS[plan.main];
  const missing = missingDetails(ai);
  const pos = 50 - (r.carSum / 10) * 46; // 취업(왼쪽) ↔ 대학원(오른쪽)

  return (
    <div className="screen flush">
      <div style={{ background: 'var(--surface)', borderRadius: '0 0 28px 28px' }}>
        <TopBar title="선배가 추천하는 학기 계획" transparent wide />
        <div style={{ padding: '4px var(--pad) 22px', position: 'relative' }}>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <div style={{ flex: 1, paddingBottom: 18 }}>
              <p style={{ color: 'var(--green-text)', fontSize: 13, fontWeight: 700 }}>{main.name}의 길</p>
              <h1 className="h2" style={{ marginTop: 8, fontSize: 22 }}>{main.stance}</h1>
            </div>
            {/* 선배는 조금 왼쪽, 아래 회색 진로 위치 상자 뒤로 들어가게 */}
            <Upper persona={plan.main} height={160} style={{ marginBottom: -46, marginRight: 26, flex: 'none', position: 'relative', zIndex: 0 }} />
          </div>
          <div className="pos" style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ fontSize: 13 }}>
              <b>내 진로 위치는 {r.car === 'J' ? '취업' : '대학원'}에 더 가까워요</b>
            </div>
            <div className="bar">
              <i className="tick" />
              <i className="me" style={{ left: `${pos}%` }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
              {r.car === 'J' ? <b>취업</b> : <span className="sub">취업</span>}
              {r.car === 'G' ? <b>대학원</b> : <span className="sub">대학원</span>}
            </div>
          </div>
        </div>
      </div>
      {plan.source === 'ai' && missing.length > 0 && (
        <div className="pb-cta" style={{ paddingTop: 14, paddingBottom: 0 }}>
          {ai?.error ? (
            <p className="note-s">
              학기별 자세한 설명 {missing.length}개를 아직 못 만들었어요. {ai.error.message}{' '}
              <button className="btn" style={{ marginLeft: 6 }} onClick={() => runAiPlan().catch(() => undefined)}>다시 시도</button>
            </p>
          ) : (
            <p className="note-s">학기별 자세한 설명을 만드는 중이에요 ({(ai?.terms.length ?? 0) - missing.length}/{ai?.terms.length ?? 0})</p>
          )}
        </div>
      )}
      <div className="pb-cta" style={{ paddingTop: 22 }}>
        <SemesterDeck plan={plan} page={page} onPage={setPage} />
      </div>
      <Cta>
        <button className="btn btn-primary vt-ask" onClick={() => morph(() => nav('/chat', { state: { vt: true, page } }))}>
          {Icon.chat()} 선배에게 자세히 물어보기
        </button>
      </Cta>
    </div>
  );
}
