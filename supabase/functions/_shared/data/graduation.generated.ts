// 자동 생성 파일 — 직접 고치지 않는다. node scripts/build-ai-data.mjs
// 졸업요건 조회. 지금은 임시 상수이고, 규성 님의 DB 데이터(graduation_requirements 테이블)가 오면
// getGraduationRequirement 하나만 바꾸면 된다. 다른 코드는 이 함수를 통해서만 요건을 읽는다.

export interface GraduationRequirement {
  /** 이 요건이 적용되는 학번 범위 (toYear 없으면 상한 없음) */
  fromYear: number;
  toYear?: number;
  /** 전공코어 이수 과목 수 (기초필수 4개 포함) */
  coreRequired: number;
  /** 기초필수 4개가 coreRequired 에 포함된다 (확정) */
  foundationIncluded: true;
  /** 자유 선택 코어 수 = coreRequired - 기초필수 4 (계산값) */
  coreFreeRequired: number;
  /** 전공심화 이수 과목 수 */
  advancedRequired: number;
  source: 'temp-constant';
  notes: string;
}

const FOUNDATION_COUNT = 4; // 기초필수 4개 고정
const TEMP_24_ONWARD: GraduationRequirement = {
  fromYear: 24,
  coreRequired: 7,
  advancedRequired: 11,
  foundationIncluded: true,
  coreFreeRequired: 7 - FOUNDATION_COUNT,
  source: 'temp-constant',
  notes: '임시 상수: 24학번 이후 기본값(코어 7 = 기초필수 4 + 자유 선택 3, 심화 11). 규성 님 DB 데이터 도착 시 교체.',
};

/** 학번 → 졸업요건. 서비스 대상(24학번 이후)이 아니면 null. DB 연동 시 이 함수만 교체한다. */
export function getGraduationRequirement(entryYear: number): GraduationRequirement | null {
  if (!Number.isFinite(entryYear) || entryYear < TEMP_24_ONWARD.fromYear) return null;
  return TEMP_24_ONWARD;
}
