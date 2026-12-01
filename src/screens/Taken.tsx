import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Cta, Progress, TopBar } from '../components/ui';
import { CATEGORY_ORDER, COURSES, REQ_ACTS } from '../data/catalog';
import { getState, setState, useApp } from '../state/store';

/** 04 이미 들은 전공과목 */
export default function Taken() {
  const nav = useNavigate();
  const profile = useApp((s) => s.profile);
  const [sel, setSel] = useState<Set<string>>(new Set(getState().taken));
  if (!profile) return <Navigate to="/onboard/grade" replace />;

  const toggle = (id: string) =>
    setSel((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  return (
    <div className="screen flush">
      <TopBar right="기본 정보 2 / 2" rightInk />
      <Progress value={1} />
      <div className="screen">
        <h1 className="h1" style={{ marginTop: 40 }}>{'이미 들은 과목과\n해 본 활동을 골라 주세요'}</h1>
        {CATEGORY_ORDER.map((cat) => {
          const list = COURSES.filter((c) => c.cat === cat);
          const n = list.filter((c) => sel.has(c.id)).length;
          return (
            <section key={cat}>
              <div className="label">
                {cat} <small>{n} / {list.length}</small>
              </div>
              <div className="chips">
                {list.map((c) => (
                  <button key={c.id} className={`chip${sel.has(c.id) ? ' on' : ''}`} onClick={() => toggle(c.id)} aria-pressed={sel.has(c.id)}>
                    {c.name}
                  </button>
                ))}
              </div>
            </section>
          );
        })}
        <section>
          <div className="label">
            졸업 요건 비교과 <small>{REQ_ACTS.filter((a) => sel.has(a.id)).length} / {REQ_ACTS.length}</small>
          </div>
          <div className="chips">
            {REQ_ACTS.map((a) => (
              <button key={a.id} className={`chip${sel.has(a.id) ? ' on' : ''}`} onClick={() => toggle(a.id)} aria-pressed={sel.has(a.id)}>
                {a.name}
              </button>
            ))}
          </div>
        </section>
        <Cta flush>
          <button
            className="btn btn-primary"
            onClick={() => {
              setState({ taken: [...sel] });
              nav('/survey/approach');
            }}
          >
            {sel.size ? `${sel.size}개 선택 · 다음` : '아직 없어요 · 다음'}
          </button>
        </Cta>
      </div>
    </div>
  );
}
