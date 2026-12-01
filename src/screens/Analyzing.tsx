import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { analyzeScenes } from '../components/LoadScenes';
import { SceneLoop } from '../components/SceneLoop';
import { computeResult, isComplete } from '../logic/scoring';
import { getState, setState, useApp } from '../state/store';

const STEPS = ['유형 분석', '2026 로드맵과 맞춰보기', '비교과 활동 찾기'];

/** 09 분석 중 */
export default function Analyzing() {
  const nav = useNavigate();
  const answers = useApp((s) => s.answers);
  const [step, setStep] = useState(0);
  const complete = isComplete(answers);

  useEffect(() => {
    if (!complete) return;
    // 계산은 즉시 끝나지만, 무엇을 하는지 보여 주려고 단계별로 짧게 보여 준다
    setState({ result: computeResult(getState().answers), plan: null, ai: null, changes: [] });
    // 장면이 한 바퀴 돌 만큼은 보여 준다 (GPT 연결 뒤에는 응답이 올 때까지)
    const ts = STEPS.map((_, i) => window.setTimeout(() => setStep(i + 1), 1300 * (i + 1)));
    const go = window.setTimeout(() => nav('/result', { replace: true }), 1300 * STEPS.length + 500);
    return () => [...ts, go].forEach((t) => window.clearTimeout(t));
  }, [complete, nav]);

  if (!complete) return <Navigate to="/survey/approach" replace />;
  return (
    <div className="screen">
      <SceneLoop steps={STEPS.map((text, i) => ({ text, scene: analyzeScenes(computeResult(answers).type)[i] }))} step={step} title="결과를 정리하고 있어요" />
    </div>
  );
}
