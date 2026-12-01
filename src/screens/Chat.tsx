import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Avatar, Icon, Sheet, TopBar, Upper } from '../components/ui';
import { SENIORS, type Persona } from '../data/profiles';
import { findItem, sendChat } from '../lib/chat';
import { exportPlan } from '../lib/supabase';
import { OFFER_UNCERTAIN_NOTICE, type PlanItem, type SeniorPlan } from '../logic/plan';
import { getState, setState, uid, useApp, type ChatMsg, type Proposal } from '../state/store';

const josaEun = (w: string) => {
  const c = w.charCodeAt(w.length - 1);
  return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? '은' : '는';
};

function applyToPlan(plan: SeniorPlan, term: string, fromKey: string, next: PlanItem): SeniorPlan {
  return {
    ...plan,
    semesters: plan.semesters.map((s) => (s.term !== term ? s : { ...s, items: s.items.map((i) => (i.key === fromKey ? next : i)) })),
  };
}

/** 17–22 선배 상세 + 채팅 · 플랜 고치기 · 저장 */
export default function Chat() {
  const nav = useNavigate();
  const plan = useApp((s) => s.plan)!;
  const result = useApp((s) => s.result)!;
  const changes = useApp((s) => s.changes);
  const [persona, setPersona] = useState<Persona>(plan.main);
  const msgs = useApp((s) => s.chats[persona]);
  const [expanded, setExpanded] = useState(true);
  const startPage = (useLocation().state as { page?: number } | null)?.page ?? 0;
  const [page, setPage] = useState(startPage);
  const [ref, setRef] = useState<{ key: string; name: string } | null>(null);
  const [text, setText] = useState('');
  const [thinking, setThinking] = useState<string | null>(null);
  const [streaming, setStreaming] = useState<string | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);
  const pagerRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const pressTimer = useRef<number>();
  const other: Persona = persona === 'industry' ? 'grad' : 'industry';

  const setMsgs = (fn: (m: ChatMsg[]) => ChatMsg[]) => setState((s) => ({ chats: { ...s.chats, [persona]: fn(s.chats[persona]) } }));

  // 처음 들어오면 선배가 먼저 인사
  useEffect(() => {
    if (msgs.length) return;
    const s0 = plan.semesters[0];
    setMsgs(() => [
      {
        id: uid(),
        role: 'senior',
        text: `${s0.label}${josaEun(s0.label)} ${s0.title.replace(/ 학기$/, '')} 학기예요. 위에서 궁금한 항목을 꾹 눌러서 물어봐도 돼요.`,
      },
    ]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [persona]);

  useEffect(() => {
    if (!expanded) endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [msgs.length, streaming, thinking, expanded]);

  useEffect(() => () => abortRef.current?.abort(), []);

  // 키보드: iOS 사파리는 키보드가 화면을 덮기만 하고 레이아웃을 줄이지 않는다.
  // visualViewport로 가려진 높이를 재서 입력창을 그만큼 올리고, 마지막 메시지가 보이게 한다.
  const [kb, setKb] = useState(0);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const update = () => {
      const covered = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
      setKb(covered > 80 ? covered : 0); // 주소창 접힘 같은 작은 변화는 무시
    };
    update();
    vv.addEventListener('resize', update);
    vv.addEventListener('scroll', update);
    return () => {
      vv.removeEventListener('resize', update);
      vv.removeEventListener('scroll', update);
    };
  }, []);
  useEffect(() => {
    if (kb) window.setTimeout(() => endRef.current?.scrollIntoView({ block: 'end' }), 60);
  }, [kb]);

  // 개요에서 넘겨 본 학기 카드에서 바로 시작한다
  useLayoutEffect(() => {
    const el = pagerRef.current;
    if (el && startPage) el.scrollLeft = (el.firstElementChild as HTMLElement).offsetWidth * startPage + 10 * startPage;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const goPage = (i: number) => {
    setPage(i);
    const el = pagerRef.current;
    if (el) el.scrollTo({ left: (el.firstElementChild as HTMLElement).offsetWidth * i + 10 * i, behavior: 'smooth' });
  };

  const pick = (it: PlanItem) => {
    setRef({ key: it.key, name: it.name });
    setExpanded(false);
    navigator.vibrate?.(15);
  };
  const pressStart = (it: PlanItem) => {
    pressTimer.current = window.setTimeout(() => pick(it), 450);
  };
  const pressEnd = () => window.clearTimeout(pressTimer.current);

  const send = () => {
    const q = text.trim();
    if (!q || thinking || streaming !== null) return;
    const userMsg: ChatMsg = { id: uid(), role: 'user', text: q, ref: ref ?? undefined };
    const history = [...getState().chats[persona], userMsg];
    setMsgs((m) => [...m, userMsg]);
    setText('');
    setRef(null);
    setExpanded(false);
    setThinking('선배가 고민 중이에요');
    let acc = '';
    let proposal: Proposal | undefined;
    abortRef.current = new AbortController();
    sendChat(
      { persona, text: q, ref: userMsg.ref, plan: getState().plan!, result, history },
      {
        onThinking: (l) => setThinking(l),
        onDelta: (d) => {
          setThinking(null);
          acc += d;
          setStreaming(acc);
        },
        onProposal: (p) => (proposal = p),
        onDone: () => {
          setThinking(null);
          setStreaming(null);
          setMsgs((m) => [...m, { id: uid(), role: 'senior', text: acc || '음, 다시 한 번 물어봐 줄래요?', proposal, proposalState: proposal ? 'open' : undefined }]);
        },
        onError: (e) => {
          setThinking(null);
          setStreaming(null);
          setMsgs((m) => [...m, { id: uid(), role: 'system', text: `답장을 못 받았어요. ${e}` }]);
        },
      },
      abortRef.current.signal,
    );
  };

  const apply = (msg: ChatMsg) => {
    const p = msg.proposal!;
    const cur = getState().plan!;
    const found = findItem(cur, p.fromKey);
    if (!found) return;
    const next: PlanItem = { ...p.to, key: `${p.term}:${p.to.id}`, tag: p.to.kind === 'course' ? '교과' : '비교과', ...(cur.source === 'ai' ? { shared: false } : {}) };
    const changeId = uid();
    setState((s) => ({
      plan: applyToPlan(s.plan!, p.term, p.fromKey, next),
      changes: [...s.changes, { ...p, id: changeId, at: new Date().toISOString(), fromItem: found.item }],
      chats: {
        ...s.chats,
        [persona]: [
          ...s.chats[persona].map((m) => (m.id === msg.id ? { ...m, proposalState: 'applied' as const } : m)),
          { id: uid(), role: 'system' as const, text: `${p.term} ${next.tag}  ${p.from.name} → ${p.to.name}`, changeId },
        ],
      },
    }));
  };

  const revert = (changeId: string) => {
    const c = getState().changes.find((x) => x.id === changeId);
    if (!c) return;
    setState((s) => ({
      plan: applyToPlan(s.plan!, c.term, `${c.term}:${c.to.id}`, c.fromItem),
      changes: s.changes.filter((x) => x.id !== changeId),
      chats: { ...s.chats, [persona]: s.chats[persona].map((m) => (m.changeId === changeId ? { ...m, text: `${m.text} (되돌렸어요)`, changeId: undefined } : m)) },
    }));
  };

  const save = async () => {
    setState((s) => ({ saved: { at: new Date().toISOString(), persona: s.plan!.main, plan: s.plan!, changes: s.changes.length } }));
    await exportPlan();
    nav('/home', { replace: true });
  };

  const counts = useMemo(() => {
    const all = plan.semesters.flatMap((s) => s.items);
    return { c: all.filter((i) => i.kind === 'course').length, a: all.filter((i) => i.kind === 'activity').length };
  }, [plan]);
  const changedTerms = new Set(changes.map((c) => c.term));

  // 안내 문구 아래 대표 질문 예시 하나: 지금 플랜의 첫 과목으로
  const example = useMemo(() => {
    const c1 = plan.semesters.flatMap((x) => x.items).find((i) => i.kind === 'course')?.name ?? '자료구조개론';
    return `${c1}${josaEun(c1)} 어떤 교수님들이 강의하시나요? 차이는 뭔가요?`;
  }, [plan]);

  return (
    <div className="screen flush" style={{ minHeight: '100dvh' }}>
      <div className="sheet">
        <TopBar
          transparent
          title={
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <Avatar persona={persona} size={26} />
              {SENIORS[persona].name}
            </span>
          }
          right={
            <button
              aria-label={`${SENIORS[other].name}로 바꾸기`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 2, color: 'var(--why)' }}
              onClick={() => {
                abortRef.current?.abort();
                setThinking(null);
                setStreaming(null);
                setPersona(other);
              }}
            >
              <Avatar persona={other} size={22} />
              {Icon.swap}
            </button>
          }
        />
        {expanded ? (
          <>
            <div className="tabs" role="tablist">
              {plan.semesters.map((s, i) => (
                <button key={s.term} role="tab" aria-selected={page === i} className={page === i ? 'on' : ''} onClick={() => goPage(i)}>
                  {s.term}
                </button>
              ))}
            </div>
            <div
              className="pager vt-deck"
              ref={pagerRef}
              onScroll={(e) => {
                const el = e.currentTarget;
                const w = (el.firstElementChild as HTMLElement)?.offsetWidth ?? 1;
                const i = Math.round(el.scrollLeft / (w + 10));
                if (i !== page) setPage(i);
              }}
            >
              {plan.semesters.map((s) => (
                <article className="scard" key={s.term}>
                  <h3 style={{ fontSize: 16, fontWeight: 700 }}>{s.label}</h3>
                  {s.offerNotice && <p className="note-s">{OFFER_UNCERTAIN_NOTICE}</p>}
                  {(['교과', '비교과'] as const).map((tag) => (
                    <div key={tag}>
                      <div className="sec-label">{tag}</div>
                      {s.items
                        .filter((i) => i.tag === tag)
                        .map((it) => (
                          <div key={it.key}>
                            <button
                              className={`nbox${ref?.key === it.key ? ' sel' : ''}`}
                              onPointerDown={() => pressStart(it)}
                              onPointerUp={pressEnd}
                              onPointerLeave={pressEnd}
                              onContextMenu={(e) => e.preventDefault()}
                              onClick={() => pick(it)}
                            >
                              <b>{it.name}</b>
                              {!it.alt && <small className="common">공통</small>}
                            </button>
                            <p className="rbar">{it.why}</p>
                            {it.prereqNotice && <p className="note-s">{it.prereqNotice}</p>}
                          </div>
                        ))}
                    </div>
                  ))}
                </article>
              ))}
            </div>
            <div className="dots">
              {plan.semesters.map((s, i) => (
                <i key={s.term} className={i === page ? 'on' : ''} />
              ))}
            </div>
            <div className="guide">
              <Upper persona={persona} height={86} style={{ marginLeft: 26 }} />
              <p>
                궁금한 항목을 꾹 누르면
                <br />
                선배가 채팅으로 설명해 줘요
                <span className="guide-eg">e.g. {example}</span>
              </p>
            </div>
            <button className="handle" aria-label="접기" onClick={() => setExpanded(false)} style={{ display: 'block', width: 60, height: 18, background: 'none', position: 'relative' }}>
              <i style={{ position: 'absolute', left: 10, right: 10, top: 7, height: 4, borderRadius: 2, background: 'var(--dis)' }} />
            </button>
          </>
        ) : (
          <div className="mini">
            <b>내 플랜</b>
            <span>
              {plan.semesters.length}학기 · {changes.length ? `선배와 바꾼 것 ${changes.length}개` : `교과 ${counts.c} · 비교과 ${counts.a}`}
            </span>
            <button className="btn-sm btn-primary" onClick={() => setSaveOpen(true)}>
              저장
            </button>
            <button aria-label="펼치기" onClick={() => setExpanded(true)} style={{ padding: 4 }}>
              {Icon.down}
            </button>
          </div>
        )}
      </div>

      <div className="msgs" onTouchMove={() => expanded && setExpanded(false)}>
        {msgs.map((m) =>
          m.role === 'system' ? (
            <div className="sys" key={m.id}>
              {m.text}
              {m.changeId && <button onClick={() => revert(m.changeId!)}>되돌리기</button>}
            </div>
          ) : (
            <div className={`brow ${m.role}`} key={m.id}>
              <div className="bcol">
            <div className={`bubble ${m.role}`}>
              {m.ref && <div className="quote">{m.ref.name}</div>}
              {m.text}
              {m.proposal && (
                <div className="prop">
                  <div className="t">플랜 바꾸기 제안</div>
                  <div className="w">
                    {plan.semesters.find((s) => s.term === m.proposal!.term)?.label} · {m.proposal.to.kind === 'course' ? '교과' : '비교과'}
                  </div>
                  <div className="ft">
                    <s>{m.proposal.from.name}</s> → <b>{m.proposal.to.name}</b>
                  </div>
                  {m.proposalState === 'open' ? (
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn-sm btn-primary" style={{ flex: 1, height: 40 }} onClick={() => apply(m)}>
                        바꾸기
                      </button>
                      <button
                        className="btn-sm"
                        style={{ flex: 1, height: 40, background: '#fff', border: '1px solid var(--line2)', whiteSpace: 'nowrap', fontSize: 13 }}
                        onClick={() => setMsgs((ms) => ms.map((x) => (x.id === m.id ? { ...x, proposalState: 'dismissed' } : x)))}
                      >
                        그대로 둘래요
                      </button>
                    </div>
                  ) : (
                    <div className="sub">{m.proposalState === 'applied' ? '플랜에 반영했어요' : '그대로 두었어요'}</div>
                  )}
                </div>
              )}
            </div>
              </div>
            </div>
          ),
        )}
        {streaming !== null && (
          <div className="brow senior">
            <div className="bcol">
              <div className="bubble senior">{streaming}</div>
            </div>
          </div>
        )}
        {thinking && (
          <div className="thinking" aria-live="polite">
            <Upper persona={persona} height={74} style={{ marginLeft: 18, alignSelf: 'flex-start' }} />
            <div className="b">
              <div className="dd">
                <i />
                <i />
                <i />
              </div>
              {thinking}
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className={`composer${kb ? ' kb' : ''}`} style={{ marginTop: 'auto', bottom: kb }}>
        {ref && (
          <div className="refchip">
            <div>
              이 항목에 대해 물어보기
              <b>{ref.name}</b>
            </div>
            <button aria-label="취소" onClick={() => setRef(null)} style={{ color: 'var(--sub)' }}>
              {Icon.close}
            </button>
          </div>
        )}
        <form
          className="inputbar vt-ask"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onFocus={() => setExpanded(false)}
            enterKeyHint="send"
            autoComplete="off"
            placeholder={thinking || streaming !== null ? '선배가 답장 쓰는 중…' : ref ? '무엇이 궁금한가요?' : '선배에게 물어보기'}
            aria-label="메시지"
          />
          <button type="submit" className={`send${text.trim() ? ' on' : ''}`} aria-label="보내기">
            {Icon.send(text.trim() ? '#fff' : '#8A8E99')}
          </button>
        </form>
      </div>

      {saveOpen && (
        <Sheet onClose={() => setSaveOpen(false)}>
          <h2 className="h2" style={{ marginTop: 6 }}>내 플랜으로 저장할까요?</h2>
          <p className="sub" style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8, fontSize: 13 }}>
            <Avatar persona={plan.main} size={20} />
            {SENIORS[plan.main].name}와 만든 플랜{changes.length ? ` · 바꾼 것 ${changes.length}개` : ''}
          </p>
          <div style={{ marginTop: 18 }}>
            {plan.semesters.map((s) => (
              <div key={s.term} style={{ display: 'flex', gap: 16, padding: '12px 0', borderTop: '1px solid var(--line)' }}>
                <b style={{ fontSize: 15, width: 28 }}>{s.term}</b>
                <div style={{ flex: 1, fontSize: 14, lineHeight: 1.5 }}>
                  <div>{s.items.filter((i) => i.kind === 'course').map((i) => i.name).join(' · ')}</div>
                  <div className="sub" style={{ fontSize: 13 }}>{s.items.filter((i) => i.kind === 'activity').map((i) => i.name).join(' · ')}</div>
                  {changedTerms.has(s.term) && <div style={{ color: 'var(--green-text)', fontSize: 12, fontWeight: 700 }}>선배와 바꿈</div>}
                </div>
              </div>
            ))}
          </div>
          <div style={{ height: 16 }} />
          <button className="btn btn-primary" onClick={save}>
            저장하고 홈으로
          </button>
          <button className="btn-link sub" onClick={() => setSaveOpen(false)}>
            조금 더 이야기할래요
          </button>
        </Sheet>
      )}
    </div>
  );
}
