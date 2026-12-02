// 과목 상세. 모든 과목이 같은 틀을 쓴다:
//   맨 위 블록(학수번호·과목명·분류) → 선배가 고른 이유 → 한눈에 → 성적 반영 → 한 학기 흐름 → 미리 알아 둘 것 → 출처
// 강의계획서를 정리한 과목(data/syllabus.ts)만 '한눈에'부터 채워지고, 나머지는 학과 개요와 선수과목만 보여 준다.
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { CAT_SHORT, Heart } from '../abtest/Variants';
import '../abtest/abtest.css';
import { COURSE_BY_ID } from '../data/catalog';
import { SYLLABI, type Syllabus } from '../data/syllabus';
import { Icon } from '../components/ui';
import { toggleReact, useApp } from '../state/store';

const OFFERED: Record<string, string> = { confirmed: '2026-2 개설', not_offered: '2026-2 미개설', unconfirmed: '개설 미확인' };

export default function CourseDetail() {
  const { id = '' } = useParams();
  const nav = useNavigate();
  const st = (useLocation().state ?? {}) as { why?: string; rank?: number };
  const c = COURSE_BY_ID[id];
  const liked = useApp((s) => s.courseReact[id] === 'like');
  const taken = useApp((s) => s.taken);
  if (!c) {
    return (
      <div className="cd">
        <div className="cd-sheet static">
          <p className="cd-empty">과목을 찾지 못했어요.</p>
        </div>
      </div>
    );
  }
  const syl: Syllabus | undefined = SYLLABI[id];
  const why = st.why ?? c.why;
  const takenNames = taken.map((t) => COURSE_BY_ID[t]?.name).filter((n): n is string => !!n);
  const pre = (c.pre ?? []).map((p) => ({ id: p, name: COURSE_BY_ID[p]?.name ?? p, taken: taken.includes(p) }));

  return (
    <div className="cd">
      <header className="cd-hero" style={{ viewTransitionName: 'course-hero' }}>
        <button className="cd-back" aria-label="뒤로" onClick={() => nav(-1)}>
          {Icon.back}
        </button>
        <div className="cd-hero-body">
          <span className="cd-code">
            {c.courseCode ?? '학수번호 없음'}
            {st.rank ? ` · 추천 ${st.rank}위` : ''}
          </span>
          <h1>{c.name}</h1>
          <span className="cd-hero-tags">
            <span>{CAT_SHORT[c.cat]}</span>
            <span>보통 {c.term[0]}학년 {c.term[2]}학기</span>
            {c.tenK && <span>1만라인</span>}
            {c.offered && <span>{OFFERED[c.offered]}</span>}
          </span>
        </div>
      </header>

      <div className="cd-sheet">
        <section className="cd-sec">
          <h2>선배가 고른 이유</h2>
          <p className="cd-why">{why}</p>
        </section>

        {syl ? (
          <>
            <section className="cd-sec">
              <h2>한눈에</h2>
              <dl className="cd-facts">
                <div>
                  <dt>수업</dt>
                  <dd>{syl.format}</dd>
                </div>
                {syl.schedule && (
                  <div>
                    <dt>시간</dt>
                    <dd>{syl.schedule}</dd>
                  </div>
                )}
                <div>
                  <dt>과제</dt>
                  <dd>{syl.work.join(' · ')}</dd>
                </div>
                {syl.tools.length > 0 && (
                  <div>
                    <dt>쓰는 것</dt>
                    <dd>{syl.tools.join(', ')}</dd>
                  </div>
                )}
                {syl.textbook && (
                  <div>
                    <dt>교재</dt>
                    <dd>{syl.textbook}</dd>
                  </div>
                )}
              </dl>
            </section>

            <section className="cd-sec">
              <h2>
                성적은 이렇게 매겨요
                <small>
                  시험 {sum(syl, 'exam')} : 과제 {sum(syl, 'work')}
                </small>
              </h2>
              <div className="cd-grade" role="img" aria-label={syl.grading.map((g) => `${g.label} ${g.pct}%`).join(', ')}>
                {syl.grading.map((g, i) => (
                  <i key={g.label} className={g.kind} style={{ flexGrow: g.pct, animationDelay: `${120 + i * 60}ms` }} />
                ))}
              </div>
              <ul className="cd-legend">
                {syl.grading.map((g) => (
                  <li key={g.label}>
                    <i className={g.kind} />
                    {g.label}
                    <b>{g.pct}%</b>
                  </li>
                ))}
              </ul>
            </section>

            <section className="cd-sec">
              <h2>
                한 학기 동안 배우는 것
                <small>수업 {syl.parts.reduce((a, p) => a + p.topics.reduce((b, t) => b + t.lectures, 0), 0)}번</small>
              </h2>
              {syl.parts.map((part) => (
                <div key={part.title} className="cd-part">
                  <p className="cd-part-t">{part.title}</p>
                  <ul>
                    {part.topics.map((t) => (
                      <li key={t.name}>
                        <span>{t.name}</span>
                        <span className="cd-dots" aria-label={`수업 ${t.lectures}번`}>
                          {Array.from({ length: t.lectures }, (_, i) => (
                            <i key={i} />
                          ))}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>

            <section className="cd-sec">
              <h2>먼저 알고 가면 좋은 것</h2>
              <div className="cd-chips">
                {syl.prereqText.map((p) => {
                  // 이미 들은 과목이면 체크 (계획서 표기와 과목명이 조금 달라서 앞부분으로 맞춘다)
                  const ok = takenNames.some((n) => n.startsWith(p) || p.startsWith(n.replace(/(개론|실습)$/, '')));
                  return (
                    <span key={p} className={ok ? 'ok' : ''}>
                      {ok && Icon.check('currentColor', 11)}
                      {p}
                    </span>
                  );
                })}
              </div>
              <ul className="cd-rules">
                {syl.rules.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </section>
            <p className="cd-src">{syl.source} 기준</p>
          </>
        ) : (
          <>
            {pre.length > 0 && (
              <section className="cd-sec">
                <h2>먼저 들으면 좋은 과목</h2>
                <div className="cd-chips">
                  {pre.map((p) => (
                    <span key={p.id} className={p.taken ? 'ok' : ''}>
                      {p.taken && Icon.check('currentColor', 11)}
                      {p.name}
                    </span>
                  ))}
                </div>
              </section>
            )}
            {c.description && (
              <section className="cd-sec">
                <h2>학과 과목 소개</h2>
                <p className="cd-desc">{c.description}</p>
              </section>
            )}
            <p className="cd-src">이 과목 강의계획서는 아직 정리하지 않았어요.</p>
          </>
        )}
      </div>

      <div className="cd-bar">
        <button className={`cd-like${liked ? ' on' : ''}`} aria-pressed={liked} onClick={() => toggleReact(id, 'like')}>
          <Heart on={liked} size={20} />
          {liked ? '마음에 들어요' : '마음에 들어요 남기기'}
        </button>
      </div>
    </div>
  );
}

const sum = (s: Syllabus, k: 'exam' | 'work') => s.grading.filter((g) => g.kind === k).reduce((a, g) => a + g.pct, 0);
