// 자동 생성 파일 — 직접 고치지 않는다. node scripts/build-ai-data.mjs
// 졸업요건 조회. 값은 Supabase graduation_summary 표(백엔드 규성 님 관리)에서 온다.
// scripts/pull-supabase-data.mjs 가 표를 받고, scripts/build-catalog.mjs 가 아래 생성 구역(ROWS)을 채운다.
// 다른 코드는 getGraduationRequirement 를 통해서만 요건을 읽는다.
// 이 파일은 scripts/build-ai-data.mjs 가 Edge 용(supabase/functions/_shared/data/graduation.generated.ts)으로 그대로 복사한다.

export interface GraduationRequirement {
  /** 이 요건이 적용되는 학번 범위 (뒤 2자리, toYear 없으면 상한 없음) */
  fromYear: number;
  toYear?: number;
  /** 전공코어 이수 과목 수 (foundationIncluded 면 기초필수 4개 포함) */
  coreRequired: number;
  /** 기초필수 4개가 coreRequired 에 포함되는지 (24학번 이후 true, 그 전은 기초필수가 없어 false) */
  foundationIncluded: boolean;
  /** 자유 선택 코어 수 = coreRequired - 기초필수 4 (foundationIncluded 일 때, 계산값) */
  coreFreeRequired: number;
  /** 전공심화 이수 과목 수 */
  advancedRequired: number;
  /** 졸업평가 인턴십이 필요한지 (null 이면 미확인) */
  internshipRequired: boolean | null;
  source: 'supabase';
  notes: string;
}

interface GraduationRow {
  fromYear: number;
  toYear: number | null;
  coreRequired: number;
  foundationIncluded: boolean;
  advancedRequired: number;
  internshipRequired: boolean | null;
}

// <generated:graduation_summary>
// scripts/build-catalog.mjs 가 hpyjjdsvccxwgefklizj.supabase.co public.graduation_summary (2026-12-02T03:30:00Z) 로 채운다. 직접 고치지 않는다.
const ROWS: GraduationRow[] = [
  {
    "fromYear": 0,
    "toYear": 16,
    "coreRequired": 11,
    "foundationIncluded": false,
    "advancedRequired": 7,
    "internshipRequired": false
  },
  {
    "fromYear": 17,
    "toYear": 21,
    "coreRequired": 11,
    "foundationIncluded": false,
    "advancedRequired": 7,
    "internshipRequired": true
  },
  {
    "fromYear": 22,
    "toYear": 23,
    "coreRequired": 11,
    "foundationIncluded": false,
    "advancedRequired": 7,
    "internshipRequired": true
  },
  {
    "fromYear": 24,
    "toYear": null,
    "coreRequired": 7,
    "foundationIncluded": true,
    "advancedRequired": 11,
    "internshipRequired": true
  }
];
// </generated:graduation_summary>

const FOUNDATION_COUNT = 4; // 기초필수 4개 고정
/** 서비스 대상 학번 (12/1 팀 결정: 24학번 이후, 선택지 24~26). 넓히려면 팀 결정 후 이 값과 학번 선택 화면을 같이 바꾼다. */
export const SERVICE_FROM_YEAR = 24;

/** 학번 → 졸업요건. 서비스 대상(24학번 이후)이 아니거나 표에 해당 학번이 없으면 null. */
export function getGraduationRequirement(entryYear: number): GraduationRequirement | null {
  if (!Number.isFinite(entryYear) || entryYear < SERVICE_FROM_YEAR) return null;
  const row = ROWS.find((r) => r.fromYear <= entryYear && (r.toYear == null || entryYear <= r.toYear));
  if (!row) return null;
  return {
    fromYear: row.fromYear,
    ...(row.toYear != null ? { toYear: row.toYear } : {}),
    coreRequired: row.coreRequired,
    foundationIncluded: row.foundationIncluded,
    coreFreeRequired: row.foundationIncluded ? row.coreRequired - FOUNDATION_COUNT : row.coreRequired,
    advancedRequired: row.advancedRequired,
    internshipRequired: row.internshipRequired,
    source: 'supabase',
    notes: `Supabase graduation_summary (${row.fromYear}~${row.toYear ?? ''}학번)`,
  };
}
