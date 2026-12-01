import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Cta, Progress, TopBar } from '../components/ui';
import { JG_ITEMS, MS_ITEMS, TIEBREAK, TOTAL_QUESTIONS, type BipolarItem } from '../data/survey';
import { needsTiebreak, type Answers } from '../logic/scoring';
import { setBip, useApp } from '../state/store';

export function answeredCount(a: Answers) {
  const bip = [...MS_ITEMS, ...JG_ITEMS].filter((i) => a.bip[i.id] !== undefined).length;
  return bip + (a.scenes.length ? 1 : 0) + Object.keys(a.roles).length;
}

const LABELS = ['전혀 아니다', '아니다', '보통이다', '그렇다', '매우 그렇다'];

/** 문장에서 핵심 구절만 굵게 */
function Emph({ text, k }: { text: string; k: string }) {
  const i = text.indexOf(k);
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <b>{k}</b>
      {text.slice(i + k.length)}
    </>
  );
}

/** 문장 하나 + 동의 정도 5점 (아니다 ← → 그렇다) */
function Bipolar({ item, value, state, onPick }: { item: BipolarItem; value?: number; state: 'done' | 'active' | 'todo'; onPick: (v: number) => void }) {
  const side = value === undefined || value === 2 ? '' : value < 2 ? ' lean-no' : ' lean-yes';
  return (
    <section className={`bip likert ${state}${side}`} id={`q-${item.id}`} aria-label={`${item.id} ${item.text}`}>
      <div className="qnum">{item.id}</div>
      <h3 className="q">
        <Emph text={item.text} k={item.key} />
      </h3>
      <div className="scale" role="radiogroup" aria-label="동의하는 정도">
        {[0, 1, 2, 3, 4].map((i) => (
          <button key={`${i}${value === i ? '-on' : ''}`} role="radio" aria-checked={value === i} aria-label={LABELS[i]} className={`dot s${i}${value === i ? ' on' : ''}`} onClick={() => onPick(i)} />
        ))}
      </div>
      <div className="ends">
        <span className="end a">아니다</span>
        <span className="end mid">보통</span>
        <span className="end b">그렇다</span>
      </div>
    </section>
  );
}

function ScaleScreen({ items, title, next, withTiebreak }: { items: BipolarItem[]; title: string; next: string; withTiebreak?: boolean }) {
  const nav = useNavigate();
  const answers = useApp((s) => s.answers);
  const showTb = withTiebreak && needsTiebreak(answers);
  const all = showTb ? [...items, TIEBREAK] : items;
  const firstOpen = all.findIndex((it) => answers.bip[it.id] === undefined);
  const done = firstOpen === -1;
  const lastPicked = useRef<string | null>(null);

  // 답하면 다음 문항이 화면 가운데로 오도록 자동 스크롤
  useEffect(() => {
    if (!lastPicked.current) return;
    const target = firstOpen >= 0 ? all[firstOpen].id : null;
    lastPicked.current = null;
    const t = window.setTimeout(() => {
      if (target) document.getElementById(`q-${target}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      else document.getElementById('scale-next')?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, 220);
    return () => window.clearTimeout(t);
  }, [answers, firstOpen, all]);

  return (
    <div className="screen flush">
      <div className="sticky-head">
        <TopBar right={`${Math.min(TOTAL_QUESTIONS, answeredCount(answers) + (done ? 0 : 1))} / ${TOTAL_QUESTIONS}`} />
        <Progress value={answeredCount(answers) / TOTAL_QUESTIONS} />
      </div>
      <div className="screen pb-cta" style={{ gap: 14 }}>
        <h1 className="h2" style={{ marginTop: 16, fontSize: 24, marginBottom: 6 }}>{title}</h1>
        {all.map((it, i) => (
          <div key={it.id}>
            {it.id === TIEBREAK.id && <p className="extra-note" style={{ marginBottom: 14 }}>하나만 더 물어볼게요</p>}
            <Bipolar
              item={it}
              value={answers.bip[it.id]}
              state={answers.bip[it.id] !== undefined && i !== firstOpen ? 'done' : i === firstOpen ? 'active' : 'todo'}
              onPick={(v) => {
                lastPicked.current = it.id;
                setBip(it.id, v);
              }}
            />
          </div>
        ))}
      </div>
      <Cta>
        <button id="scale-next" className="btn btn-primary" disabled={!done} onClick={() => nav(next)}>
          다음
        </button>
      </Cta>
    </div>
  );
}

export function SurveyApproach() {
  return <ScaleScreen items={MS_ITEMS} title={'평소의 나와\n얼마나 비슷한가요?'} next="/survey/field" />;
}

export function SurveyCareer() {
  return <ScaleScreen items={JG_ITEMS} title={'졸업 후를 떠올리며\n얼마나 그런지 골라 주세요'} next="/survey/role/Q12" withTiebreak />;
}
