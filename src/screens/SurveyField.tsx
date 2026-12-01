import { useNavigate } from 'react-router-dom';
import { Cta, Icon, Progress, TopBar } from '../components/ui';
import { FIELDS } from '../data/profiles';
import { MAX_SCENES, SCENES, TOTAL_QUESTIONS } from '../data/survey';
import { fieldTie } from '../logic/scoring';
import { setFieldPick, setScenes, useApp } from '../state/store';
import { answeredCount } from './SurveyScale';

/** Q6 장면 최대 3개 (체크리스트) */
export default function SurveyField() {
  const nav = useNavigate();
  const answers = useApp((s) => s.answers);
  const sel = answers.scenes;
  const full = sel.length >= MAX_SCENES;
  const toggle = (id: string) => {
    if (sel.includes(id)) setScenes(sel.filter((x) => x !== id));
    else if (!full) setScenes([...sel, id]);
  };
  return (
    <div className="screen flush">
      <div className="sticky-head">
        <TopBar right={`6 / ${TOTAL_QUESTIONS}`} />
        <Progress value={answeredCount(answers) / TOTAL_QUESTIONS} />
      </div>
      <div className="screen pb-cta">
        <div className="qnum" style={{ marginTop: 16 }}>Q6</div>
        <h1 className="h1" style={{ marginTop: 6, marginBottom: 18 }}>{'해 보고 싶은 장면을\n최대 3개 골라 주세요'}</h1>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }} role="group" aria-label="장면">
          {SCENES.map((sc) => {
            const on = sel.includes(sc.id);
            return (
              <button key={sc.id} className={`check-row${on ? ' on' : full ? ' off' : ''}`} aria-pressed={on} onClick={() => toggle(sc.id)}>
                <span className="box">{on && Icon.check()}</span>
                <span>{sc.text}</span>
              </button>
            );
          })}
        </div>
      </div>
      <Cta>
        <button className="btn btn-primary" disabled={!sel.length} onClick={() => nav(fieldTie(sel) ? '/survey/field-tie' : '/survey/career')}>
          {sel.length ? `다음 · ${sel.length}개 골랐어요` : '다음'}
        </button>
      </Cta>
    </div>
  );
}

/** Q6-1 분야 동점일 때만 */
export function SurveyFieldTie() {
  const nav = useNavigate();
  const answers = useApp((s) => s.answers);
  const tie = fieldTie(answers.scenes) ?? [];
  return (
    <div className="screen flush">
      <TopBar right={`6 / ${TOTAL_QUESTIONS}`} />
      <Progress value={answeredCount(answers) / TOTAL_QUESTIONS} />
      <div className="screen">
        <div className="qnum" style={{ marginTop: 24 }}>Q6-1</div>
        <h1 className="h1" style={{ marginTop: 6 }}>{tie.length > 2 ? '고른 분야가 똑같이 나왔어요.\n더 끌리는 쪽은?' : '두 분야가 똑같이 나왔어요.\n더 끌리는 쪽은?'}</h1>
        <div className="grow" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingBottom: 12 }}>
          {tie.map((f) => (
            <button
              key={f}
              className={`opt${answers.fieldPick === f ? ' on' : ''}`}
              onClick={() => {
                setFieldPick(f);
                window.setTimeout(() => nav('/survey/career'), 180);
              }}
            >
              <span className="t">
                {FIELDS[f].name}
                <span className="d" style={{ display: 'block' }}>{FIELDS[f].desc}</span>
              </span>
              <span className="radio" />
            </button>
          ))}
        </div>
        <button className="btn-link sub" style={{ marginBottom: 20 }} onClick={() => nav(-1)}>
          이전 문항
        </button>
      </div>
    </div>
  );
}
