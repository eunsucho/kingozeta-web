import type { ReactNode } from 'react';
import { Icon } from './ui';

export interface SceneStep {
  text: string;
  /** 기존 캐릭터로 만든 단계별 장면 (LoadScenes) */
  scene: ReactNode;
}

/**
 * 로딩 화면: 단계마다 그 장면 그림을 한 장씩 넘기며 보여 주고, 지금 단계 한 줄만 쓴다.
 * step = 끝난 단계 수 (0부터). 모두 끝나면 마지막 장면에 머문다.
 */
export function SceneLoop({ steps, step, title }: { steps: SceneStep[]; step: number; title: string }) {
  const cur = Math.min(step, steps.length - 1);
  const finished = step >= steps.length;

  return (
    <div className="scene-loop">
      <div className="scene-stage" aria-hidden>
        {steps.map((s, k) => {
          const pos = k < cur ? 'past' : k === cur ? 'now' : k === cur + 1 ? 'next' : 'later';
          return (
            <figure key={k} className={`scene-card ${pos}`}>
              {s.scene}
            </figure>
          );
        })}
      </div>
      <div className="scene-dots" aria-hidden>
        {steps.map((_, k) => (
          <i key={k} className={k <= cur ? 'on' : ''} />
        ))}
      </div>
      <h1 className="h2" style={{ marginTop: 22 }}>{title}</h1>
      <div className="scene-step" aria-live="polite">
        <span key={finished ? 'done' : cur} className="scene-step-in">
          {finished ? Icon.check('#1D1F24', 18) : <i className="spin" />}
          {finished ? '거의 다 됐어요' : steps[cur].text}
        </span>
      </div>
      <div className="progress" style={{ margin: '22px 0 0' }}>
        <i style={{ width: `${Math.min(1, step / steps.length) * 100}%` }} />
      </div>
    </div>
  );
}
