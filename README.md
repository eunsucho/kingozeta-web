# 선배의 조언 (SW-MBTI) · 웹

성균관대 소프트웨어학과 학생이 13문항 검사로 자기 유형을 알아보고, 교과·비교과 가이드와 두 선배(현직자·대학원생)의 조언을 받아 학기별 플랜을 저장하는 모바일 웹이에요. 화면은 Figma `Flow 최종` 페이지를 따라요.

- 화면: Vite + React + TypeScript → GitHub Pages (정적 파일)
- 로그인·저장: Supabase Auth + Postgres (RLS로 내 데이터만)
- 선배 채팅: Supabase Edge Function `senior-chat`이 LLM을 부르고 SSE로 흘려줌 (API 키는 서버에만)

Supabase 설정이 없으면 **데모 모드**로 돌아가요. 브라우저에만 저장하고, 선배 답변은 규칙으로 만든 예시 답변이에요.

## 바로 해 보기

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # 판정·추천 규칙 테스트
npm run build      # dist/ 에 정적 파일
```

## 폴더

| 경로 | 내용 |
| --- | --- |
| `src/data/survey.ts` | 검사 v5 문항 (엑셀 `SW-MBTI_검사_v5.xlsx`와 같음) |
| `src/data/profiles.ts` | 유형·분야·직무·선배 문구 |
| `src/data/catalog.ts` | 과목·비교과 카탈로그 ⚠️ **예시 데이터** — 개설 학기·선수과목·분류·1만라인 지정은 학과 요람으로 바꿔야 함 |
| `src/logic/scoring.ts` | 판정 규칙 (엑셀과 같은 계산, `scoring.test.ts`로 검증) |
| `src/logic/plan.ts` | 규칙 엔진: 교과 추천 10개, 비교과, 두 선배 학기별 플랜·갈림길 |
| `src/lib/chat.ts` | 선배 채팅 (라이브: Edge Function SSE / 데모: 예시 답변) |
| `src/lib/supabase.ts` | 로그인, 계정에 상태 저장, 플랜 저장(export) |
| `src/screens/*` | Figma 01–23 화면 |
| `supabase/migrations` | 테이블 + RLS |
| `supabase/functions/senior-chat` | LLM 호출 Edge Function |

## Supabase 연결

1. Supabase 프로젝트를 만들고 스키마를 올려요.
   ```bash
   supabase link --project-ref <프로젝트 ref>
   supabase db push
   ```
2. Authentication 설정
   - **Anonymous sign-ins** 켜기 (로그인 전에도 채팅되게)
   - **Google** 제공자 켜기 (학교 계정 로그인 버튼), **Email** (매직 링크)
   - URL Configuration → Redirect URLs 에 `https://<아이디>.github.io/<저장소>/` 와 `http://localhost:5173/` 추가
3. LLM 키는 시크릿으로만 넣어요 (브라우저 코드에 넣지 않기).
   ```bash
   supabase secrets set LLM_API_KEY=<키>
   supabase secrets set LLM_MODEL=gpt-4o-mini            # 선택
   supabase secrets set LLM_BASE_URL=https://api.openai.com/v1   # 선택, OpenAI 호환이면 무엇이든
   supabase functions deploy senior-chat
   ```
4. 로컬에서는 `.env.example`을 `.env`로 복사해 `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`를 채워요. (anon 키는 공개돼도 되는 키예요. RLS가 막아 줘요.)

## GitHub Pages 배포

1. 이 폴더(`web/`)를 저장소 루트로 올려요.
2. 저장소 Settings → Pages → Source를 **GitHub Actions**로.
3. Settings → Secrets and variables → Actions에 `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` 추가 (없으면 데모 모드로 배포).
4. `main`에 push하면 `.github/workflows/deploy.yml`이 테스트 → 빌드 → 배포해요.

GitHub Pages는 서버가 없어서 주소를 `#/result`처럼 해시로 써요. 새로고침해도 404가 안 나요.

## 원칙 (바꿀 때 지킬 것)

- 과목·활동 **선택은 규칙 엔진**이 하고, LLM은 **설명만** 해요. 바꾸기 제안도 `propose_change` 도구로 후보 목록 안에서만 하고, Edge Function이 후보에 없는 건 버려요.
- 후보 목록은 지금 브라우저가 보내요. 본인 플랜만 바뀌니 위험은 작지만, 카탈로그를 DB로 옮기면 서버에서 후보를 만드는 게 더 안전해요.
- 미정 유형은 없어요. 진로가 경계면 추가 문항 → 그래도 반반이면 "경계"로 표시하고 두 선배를 같은 비중으로.
