import { useLayoutEffect, useRef, useState } from 'react';
import { SENIORS, type Persona } from '../data/profiles';
import { OFFER_UNCERTAIN_NOTICE, type SeniorPlan } from '../logic/plan';
import { Avatar } from './ui';

/**
 * 15 두 선배 개요의 학기 카드.
 * 카드 모양은 Figma 17 채팅 화면의 학기 카드(scard · nbox · rbar)를 그대로 쓰고,
 * 위에 학기를 잇는 동그라미 단계와 "~ 학기" 설명을 둔다. 카드를 옆으로 넘기면 설명이 바뀐다.
 */
export function SemesterDeck({
  plan,
  page,
  onPage,
  checks,
  onCheck,
  minimal,
}: {
  plan: SeniorPlan;
  page: number;
  onPage: (i: number) => void;
  /** 내 플랜 화면: 설명 없이 이름 + 완료 체크만 */
  minimal?: boolean;
  checks?: Record<string, boolean>;
  onCheck?: (key: string) => void;
}) {
  const pagerRef = useRef<HTMLDivElement>(null);
  const other: Persona = plan.main === 'industry' ? 'grad' : 'industry';
  const sem = plan.semesters[page] ?? plan.semesters[0];
  const fromScroll = useRef(false);
  const [open, setOpen] = useState<Set<string>>(new Set());
  const toggleOpen = (k: string) =>
    setOpen((prev) => {
      const n = new Set(prev);
      if (n.has(k)) n.delete(k);
      else n.add(k);
      return n;
    });

  // 단계 점을 누르면 그 카드로 넘긴다
  useLayoutEffect(() => {
    if (fromScroll.current) {
      fromScroll.current = false;
      return;
    }
    const el = pagerRef.current;
    const card = el?.children[page] as HTMLElement | undefined;
    if (el && card) el.scrollTo({ left: card.offsetLeft - (el.clientWidth - card.offsetWidth) / 2, behavior: 'smooth' });
  }, [page]);

  return (
    <div className={`deck${minimal ? ' minimal' : ''}`}>
      <ol className="stepper" aria-label="학기" style={{ ['--p' as string]: plan.semesters.length > 1 ? page / (plan.semesters.length - 1) : 0 }}>
        {plan.semesters.map((s, i) => (
          <li key={s.term} className={`${i < page ? 'past' : ''}${i === page ? ' cur' : ''}`}>
            <button onClick={() => onPage(i)} aria-current={i === page ? 'step' : undefined}>
              <i />
              <span>{s.term}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="theme" aria-live="polite">
        <div key={sem.term} className="theme-in">
          <div className="sem-head">
            <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--why)' }}>{sem.label}</span>
            {page === 0 && <span className="sub" style={{ fontSize: 12, fontWeight: 500 }}>지금</span>}
          </div>
          <h3 className="sem-title">{sem.title}</h3>
        </div>
      </div>
      <div
        className={`pager${minimal ? '' : ' vt-deck'}`}
        ref={pagerRef}
        onScroll={(e) => {
          const el = e.currentTarget;
          const w = (el.firstElementChild as HTMLElement)?.offsetWidth ?? 1;
          const i = Math.max(0, Math.min(plan.semesters.length - 1, Math.round(el.scrollLeft / (w + 10))));
          if (i !== page) {
            fromScroll.current = true;
            onPage(i);
          }
        }}
      >
        {plan.semesters.map((s) => (
          <article className="scard ov" key={s.term}>
            <h3 style={{ fontSize: 16, fontWeight: 700 }}>{s.label}</h3>
            {s.offerNotice && <p className="note-s">{OFFER_UNCERTAIN_NOTICE}</p>}
            {!minimal && s.summary && <p className="rbar">{s.summary}</p>}
            {(['교과', '비교과'] as const).map((tag) => (
              <div key={tag}>
                <div className="sec-label">{tag}</div>
                {s.items
                  .filter((i) => i.tag === tag)
                  .map((it) => (
                    <div key={it.key}>
                      {minimal ? (
                        <button className={`nbox chk${tag === '비교과' ? ' act' : ''}${checks?.[it.key] ? ' done' : ''}`} onClick={() => onCheck?.(it.key)} aria-pressed={!!checks?.[it.key]}>
                          <b>{it.name}</b>
                          <span className="nchk" aria-hidden>
                            ✓
                          </span>
                        </button>
                      ) : (
                        <div className={`nbox${tag === '비교과' ? ' act' : ''}`}>
                          <b>{it.name}</b>
                          {(it.shared ?? !it.alt) && <small className="common">공통</small>}
                        </div>
                      )}
                      {/* 이유가 길어도 카드가 길어지지 않게 두 줄만, 누르면 펼친다 */}
                      {!minimal && (
                        <p className={`rbar clamp${open.has(it.key) ? ' open' : ''}`} onClick={() => toggleOpen(it.key)}>
                          {it.why}
                        </p>
                      )}
                      {!minimal && it.prereqNotice && <p className="note-s">{it.prereqNotice}</p>}
                      {!minimal && it.alt && (
                        <div className={`alt3 p-${other}`}>
                          <div className="who">
                            <Avatar persona={other} size={18} />
                            {SENIORS[other].name}라면
                          </div>
                          <b>{it.alt.name}</b>
                          <p>{it.alt.why}</p>
                          {it.alt.prereqNotice && <p className="note-s">{it.alt.prereqNotice}</p>}
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            ))}
            {!minimal && s.otherOnly?.length ? (
              <p className="note-s">
                {SENIORS[other].name}는 {s.otherOnly.map((x) => x.name).join(', ')}도 추천했어요.
              </p>
            ) : null}
            {!minimal && s.difference && <p className="note-s">{s.difference}</p>}
          </article>
        ))}
      </div>
    </div>
  );
}
