// 강의계획서를 정해진 틀로 정리한 데이터 (상세페이지용).
// 지금은 견본 1과목(데이터베이스개론)만 손으로 옮겼다. 나머지는 강의계획서 요약(교과목_26-2/요약/part*.json)을
// 같은 틀로 바꿔 넣거나, pgvector 로 계획서 원문을 검색해 채울 자리다.
// 원문에 없는 값은 지어내지 않고 비워 둔다.

export interface Syllabus {
  /** catalog 과목 id */
  courseId: string;
  term: string;
  professor: string;
  /** 수업 방식 한 줄 */
  format: string;
  schedule?: string;
  language?: string;
  textbook?: string;
  /** 성적 반영 비율 (합 100) */
  grading: { label: string; pct: number; kind: 'exam' | 'work' | 'etc' }[];
  /** 과제·프로젝트 */
  work: string[];
  tools: string[];
  /** 한 학기 수업 흐름. lectures = 그 주제에 쓰는 수업 횟수 */
  parts: { title: string; topics: { name: string; lectures: number }[] }[];
  /** 계획서에 적힌 선수 지식 그대로 */
  prereqText: string[];
  /** 미리 알아 둘 규칙 */
  rules: string[];
  source: string;
}

export const SYLLABI: Record<string, Syllabus> = {
  db: {
    courseId: 'db',
    term: '2026-2',
    professor: 'Beomseok Nam',
    format: '강의 · 질문은 Piazza 게시판',
    schedule: '화 13:30 · 목 12:00 (주 2회, 75분)',
    textbook: 'Database System Concepts 7판 (Silberschatz 외)',
    grading: [
      { label: '중간고사', pct: 30, kind: 'exam' },
      { label: '기말고사', pct: 30, kind: 'exam' },
      { label: 'SQL 과제', pct: 30, kind: 'work' },
      { label: 'DBMS 구현 프로젝트', pct: 10, kind: 'work' },
    ],
    work: ['SQL 과제', 'DBMS를 직접 구현하는 프로젝트 1개'],
    tools: ['SQL', 'Linux'],
    parts: [
      {
        title: '앞 절반 · DB를 쓰는 법',
        topics: [
          { name: 'DB 시스템 소개', lectures: 1 },
          { name: '관계형 모델·관계 대수', lectures: 1 },
          { name: 'SQL', lectures: 6 },
          { name: 'ER 다이어그램', lectures: 1 },
          { name: '정규화', lectures: 1 },
        ],
      },
      {
        title: '뒤 절반 · DB가 안에서 도는 법',
        topics: [
          { name: '저장 구조·인덱스', lectures: 3 },
          { name: '질의 계획·최적화', lectures: 2 },
          { name: '트랜잭션', lectures: 2 },
          { name: '동시성 제어', lectures: 3 },
          { name: '장애 회복', lectures: 1 },
          { name: 'NoSQL·MapReduce', lectures: 2 },
          { name: '병렬 DBMS', lectures: 1 },
          { name: '공간 인덱스·벡터 DB', lectures: 1 },
        ],
      },
    ],
    prereqText: ['이산수학', '자료구조', '알고리즘', '운영체제', '시스템프로그래밍', '리눅스 환경 프로그래밍'],
    rules: ['과제를 늦게 내면 하루에 20%씩 깎여요.', '기말고사를 안 보면 다른 점수와 관계없이 F예요.'],
    source: '2026-2 데이터베이스개론 강의계획서 (Beomseok Nam)',
  },
};
