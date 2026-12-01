import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Cta, TopBar } from '../components/ui';
import { REQ_ACTS } from '../data/catalog';
import { TYPES } from '../data/profiles';
import { recommendActivities } from '../logic/plan';
import { displayName, useApp } from '../state/store';

const REQ_ART: Record<string, { img: string; tint: string }> = {
  req_intern: { img: 'img/req-intern.svg', tint: '#E8EDFA' },
  req_sanhak: { img: 'img/req-sanhak.svg', tint: '#FBEFDC' },
};

/** 13 [3/3] 비교과 */
export default function ActivityGuide() {
  const nav = useNavigate();
  const r = useApp((s) => s.result)!;
  const t = TYPES[r.type];
  const taken = useApp((s) => s.taken);
  const acts = useMemo(() => recommendActivities(r), [r]);
  const name = useApp((s) => displayName(s.user));
  // 졸업 요건 비교과는 이미 들은 과목 화면에서 물었다. 아직 안 한 것만, 무엇인지만 짧게
  const left = REQ_ACTS.filter((a) => !taken.includes(a.id));
  // 비교과는 Layer 1(유형)로 고르므로 유형으로 부른다
  const title = `${t.name} 유형 ${name}님께\n이런 활동을 추천해요`;

  return (
    <div className="screen flush">
      <TopBar title="비교과 추천" right="3 / 3" />
      <div className="screen" style={{ gap: 14 }}>
        <h1 className="h1" style={{ marginTop: 10 }}>{title}</h1>
        {left.length > 0 && (
          <>
            <h2 className="h3" style={{ fontSize: 15, marginTop: 4 }}>졸업 전에 꼭 해야 해요</h2>
            <div className="req-list">
              {left.map((a, i) => (
                <article className="req-row" key={a.id} style={{ animationDelay: `${i * 90}ms` }}>
                  <span className="req-art" style={{ background: REQ_ART[a.id].tint }}>
                    <img src={REQ_ART[a.id].img} alt="" />
                  </span>
                  <div>
                    <h3>{a.name}</h3>
                    <p>{a.desc}</p>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}

        <h2 className="h3" style={{ fontSize: 15, marginTop: 6 }}>{t.name} 유형에게 맞는 활동</h2>
        <section className="card" style={{ padding: '4px 18px' }}>
          {acts.map((a) => {
            const body = (
              <>
                <div className="nm">
                  <span>{a.name}</span>
                  <b style={{ fontSize: 13 }}>{a.deadline ? `~${a.deadline.slice(5).replace('-', '.')}` : a.when}</b>
                </div>
                <div className="cat" style={{ fontSize: 12 }}>{a.kind}</div>
                <p className="act-why">{a.why}</p>
                {a.url && <span className="act-link">모집 공고 보기 ↗</span>}
              </>
            );
            // 링크가 있으면 줄 전체를 눌러 원문 공고로 (새 탭)
            return a.url ? (
              <a className="course act-a" key={a.id} href={a.url} target="_blank" rel="noopener noreferrer" style={{ padding: '14px 0' }}>
                {body}
              </a>
            ) : (
              <div className="course" key={a.id} style={{ padding: '14px 0' }}>
                {body}
              </div>
            );
          })}
        </section>
      </div>
      <Cta>
        <button className="btn btn-primary" onClick={() => nav('/seniors/loading')}>
          선배의 학기 플랜 보기
        </button>
      </Cta>
    </div>
  );
}
