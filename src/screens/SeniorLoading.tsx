import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { seniorScenes } from '../components/LoadScenes';
import { SceneLoop } from '../components/SceneLoop';
import { AI_ENABLED, hasAiPlan, runAiPlan, type AiPhase } from '../lib/aiPlan';
import { buildSeniorPlan, recommendCourses } from '../logic/plan';
import { getState, setState, useApp } from '../state/store';

const STEPS = ['조언해 줄 선배를 찾고 있어요', '선배와 연락이 닿았어요', '선배가 내 정보를 받았어요', '선배가 고민 중이에요', '선배가 답장을 쓰고 있어요'];

/** 14 선배 준비 로딩.
 *  - 데모 모드(Supabase 미설정): 규칙 엔진이 바로 플랜을 고른다 (기존 동작).
 *  - 라이브 모드: AI 추천을 단계별로 부르고, 실패하면 안내와 다시 시도 버튼을 보여 준다 (규칙 엔진으로 몰래 대체하지 않는다). */
export default function SeniorLoading() {
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState<AiPhase | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const main = useApp((s) => (s.result?.car === 'G' ? 'grad' : 'industry'));

  // 규칙 엔진 (데모 모드)
  useEffect(() => {
    if (AI_ENABLED) return;
    const s = getState();
    const profile = s.profile ?? { entryYear: 24, grade: 3, semester: 1 as const };
    if (s.result && (!s.plan || s.changes.length === 0)) {
      const recs = recommendCourses(s.result, s.taken, profile);
      setState({ plan: buildSeniorPlan(s.result, s.taken, profile, recs), changes: [] });
    }
    const ts = STEPS.map((_, i) => window.setTimeout(() => setStep(i + 1), 1300 * (i + 1)));
    const go = window.setTimeout(() => nav('/seniors', { replace: true }), 1300 * STEPS.length + 500);
    return () => [...ts, go].forEach((t) => window.clearTimeout(t));
  }, [nav]);

  // AI 추천 (라이브 모드). 실행기는 모듈 전역이라 화면이 다시 그려져도 한 번만 돈다.
  useEffect(() => {
    if (!AI_ENABLED) return;
    setError(null);
    const resume = hasAiPlan();
    const p = runAiPlan({ onPhase: (ph) => setPhase(ph) });
    p.catch((e: Error) => {
      if (!hasAiPlan()) setError(e.message);
    });
    if (resume) nav('/seniors', { replace: true });
    const ts = STEPS.slice(0, 4).map((_, i) => window.setTimeout(() => setStep((s) => Math.max(s, i + 1)), 1300 * (i + 1)));
    return () => ts.forEach((t) => window.clearTimeout(t));
  }, [nav, attempt]);

  useEffect(() => {
    if (phase === 'paths') setStep((s) => Math.max(s, 4));
    if (phase === 'ready') {
      setStep(STEPS.length);
      const go = window.setTimeout(() => nav('/seniors', { replace: true }), 600);
      return () => window.clearTimeout(go);
    }
  }, [phase, nav]);

  if (error)
    return (
      <div className="screen" style={{ justifyContent: 'center', textAlign: 'center', gap: 16 }}>
        <h1 className="h2">선배가 아직 준비를 못 했어요</h1>
        <p className="sub">{error}</p>
        <p className="sub" style={{ fontSize: 13 }}>끝난 단계는 저장돼 있어서, 다시 시도하면 이어서 해요.</p>
        <button className="btn btn-primary" onClick={() => { setPhase(null); setAttempt((n) => n + 1); }}>다시 시도</button>
      </div>
    );

  return (
    <div className="screen">
      <SceneLoop steps={STEPS.map((text, i) => ({ text, scene: seniorScenes(main)[i] }))} step={step} title={'선배들이 조언을\n준비하고 있어요'} />
      <p className="sub" style={{ marginTop: 'auto', paddingBottom: 40, textAlign: 'center' }}>{AI_ENABLED ? '맞춤 추천을 만드는 중이라 1분쯤 걸려요' : '보통 10초 안쪽이에요'}</p>
    </div>
  );
}
