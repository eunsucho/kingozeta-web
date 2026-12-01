import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Cta, Sheet, TopBar } from '../components/ui';
import { FIELDS, ROLES, TYPES } from '../data/profiles';
import { signInWithGoogle } from '../lib/supabase';
import { AI_ENABLED, hasAiPlan, runAiPlan } from '../lib/aiPlan';
import { LEVEL_NAME, neighborTypes } from '../logic/scoring';
import { TypeCards } from '../components/TypeCards';
import { setState, useApp } from '../state/store';

/** 10 [1/3] 유형 결과 + 11 로그인 시트 */
export default function ResultScreen() {
  const nav = useNavigate();
  const r = useApp((s) => s.result)!;
  const user = useApp((s) => s.user);
  const asked = useApp((s) => s.loginAsked);
  const [sheet, setSheet] = useState(false);
  const t = TYPES[r.type];
  const f = FIELDS[r.field];
  // 사분면 위치: 가로 = 취업(왼쪽)↔대학원(오른쪽), 세로 = 문제 정의(위)↔문제 해결(아래)
  const x = 50 - (r.carSum / 10) * 36;
  const y = 50 - (r.appSum / 10) * 36;
  const nb = neighborTypes(r);

  // 라이브 모드: 결과를 읽는 동안 AI 1차 선택을 미리 시작한다 (교과목 가이드·선배 플랜이 이어받는다)
  useEffect(() => {
    if (AI_ENABLED && !hasAiPlan()) runAiPlan().catch(() => undefined);
  }, [r.code]);

  const next = () => {
    if (!user && !asked) {
      setSheet(true);
      setState({ loginAsked: true });
    } else nav('/guide/courses');
  };

  return (
    <div className="screen flush">
      <div style={{ background: t.heroBg }}>
        <TopBar title="검사 결과" right="1 / 3" transparent />
        <div className="hero">
          <p style={{ color: t.accent, fontSize: 14, fontWeight: 500, marginTop: 6 }}>나의 SW 유형</p>
          <h1 style={{ fontSize: 46, fontWeight: 900, letterSpacing: '-0.02em', display: 'flex', alignItems: 'baseline', gap: 12, marginTop: 4 }}>
            {t.name}
            <span style={{ fontSize: 24, color: t.accent, fontWeight: 700 }}>{t.code}</span>
          </h1>
          <p style={{ fontSize: 14, marginTop: 8 }}>
            관심 분야 <b>{f.name}</b>
          </p>
          <div className="res-stage">
            <div className="quad" aria-label="내 위치">
              <span style={{ position: 'absolute', top: 8, left: 0, right: 0, textAlign: 'center' }}>문제 정의</span>
              <span style={{ position: 'absolute', bottom: 8, left: 0, right: 0, textAlign: 'center' }}>문제 해결</span>
              <span style={{ position: 'absolute', left: 6, top: '42%' }}>취업</span>
              <span style={{ position: 'absolute', right: 6, top: '42%' }}>대학원</span>
              <i className="vx" />
              <i className="hx" />
              <i className="pt" style={{ left: `${x}%`, top: `${y}%`, background: t.accent }} />
            </div>
            <div className="res-char">
              <i className="char-shadow" />
              <img src={`img/${t.code}.webp`} alt={t.name} />
            </div>
          </div>
        </div>
      </div>

      <div className="screen" style={{ gap: 14, paddingTop: 22 }}>
        <section className="card card-pad" style={{ padding: 20 }}>
          <h2 className="h3">{t.name}는 어떤 유형인가요?</h2>
          <p className="why" style={{ marginTop: 12, color: 'var(--ink)', fontSize: 15, lineHeight: 1.7, wordBreak: 'keep-all' }}>{t.description}</p>
          {[['강점', t.strength], ['잘 맞는 활동', `${t.activities} · ${r.app === 'M' ? f.activityM : f.activityS}`], ['이렇게 해 보면 좋아요', t.tip]].map(([k, v]) => (
            <div key={k} style={{ marginTop: 16 }}>
              <div style={{ color: t.accent, fontSize: 13, fontWeight: 700 }}>{k}</div>
              <p style={{ fontSize: 15, marginTop: 4, lineHeight: 1.6, wordBreak: 'keep-all' }}>{v}</p>
            </div>
          ))}
        </section>

        <section className="card card-pad" style={{ padding: '4px 20px' }}>
          <div className="kv"><span className="sub" style={{ fontSize: 14 }}>진로</span><b>{r.car === 'J' ? '취업' : '대학원'} · {LEVEL_NAME[r.carLevel]}</b></div>
          <div className="kv"><span className="sub" style={{ fontSize: 14 }}>문제 접근</span><b>{r.app === 'M' ? '문제 정의형' : '문제 해결형'} · {LEVEL_NAME[r.appLevel]}</b></div>
          <div className="kv"><span className="sub" style={{ fontSize: 14 }}>분야</span><b>{f.name}{r.tags.length ? ` · ${r.tags.join(', ')}` : ''}</b></div>
          <div className="kv"><span className="sub" style={{ fontSize: 14 }}>맡고 싶은 역할</span><b>{ROLES[r.role1].name}{r.role2 ? ` · ${ROLES[r.role2].name}` : ''}</b></div>
        </section>

        {nb.length > 0 && (
          <section className="card card-pad" style={{ padding: 20 }}>
            <h2 className="h3" style={{ fontSize: 15 }}>두 성향이 균형을 이루고 있어요</h2>
            <p className="why" style={{ marginTop: 6 }}>
              {nb.map((c) => TYPES[c].name).join(', ')} 쪽 성향도 비슷하게 나왔어요. 두 선배의 조언을 둘 다 눈여겨보세요.
            </p>
          </section>
        )}

        <TypeCards mine={r.type} />
      </div>
      <Cta>
        <button className="btn btn-primary" onClick={next}>
          교과목 가이드 보기
        </button>
      </Cta>

      {sheet && (
        <Sheet onClose={() => setSheet(false)}>
          <h2 className="h2" style={{ marginTop: 8 }}>결과를 저장할까요?</h2>
          <p style={{ fontSize: 15, lineHeight: 1.6, marginTop: 10 }}>
            로그인하면 가이드와 선배 조언을
            <br />
            언제든 다시 볼 수 있어요.
          </p>
          <div style={{ height: 24 }} />
          <button
            className="btn btn-primary"
            onClick={async () => {
              await signInWithGoogle();
              setSheet(false);
              nav('/guide/courses');
            }}
          >
            학교 계정으로 로그인
          </button>
          <button
            className="btn-link"
            style={{ marginTop: 8 }}
            onClick={() => {
              setSheet(false);
              nav('/guide/courses');
            }}
          >
            나중에
          </button>
        </Sheet>
      )}
    </div>
  );
}
