# Diggo — 굴착기 배차 플랫폼

## 프로젝트 개요

굴착기 기사와 소장을 연결하는 배차 플랫폼.
기사는 일감을 찾고, 소장은 검증된 기사를 구한다.
전자장부 기능으로 수기 장부 문제를 해결한다.

## 기술 스택

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS
- Supabase (DB, Auth, Realtime, Storage)
- Zustand (클라이언트 상태관리 - 유저 세션, role)
- TanStack Query v5 (서버 상태관리, 무한스크롤, 캐싱)
- Bun (패키지 매니저, 런타임)
- Vercel (배포)
- 카카오맵 API (주소 검색, 지도 렌더링)

## 주요 명령어

- 개발 서버 실행: bun dev
- 빌드: bun run build
- 패키지 설치: bun add [패키지명]
- 타입 체크: bun run type-check

## 폴더 구조

```
diggo/
├── app/                    # Next.js App Router
│   ├── (auth)/             # 로그인, 회원가입
│   ├── jobs/               # 일감 목록, 상세
│   ├── manager/            # 소장 전용 페이지
│   ├── mypage/             # 마이페이지, 장부
│   ├── chats/              # 채팅
│   ├── admin/              # 관리자
│   └── api/                # API Routes
├── components/             # 공통 컴포넌트
│   ├── ui/                 # 기본 UI 컴포넌트
│   └── features/           # 기능별 컴포넌트
├── hooks/                  # 커스텀 훅
├── lib/                    # 유틸리티
│   ├── supabase/           # Supabase 클라이언트
│   └── utils/              # 헬퍼 함수
├── store/                  # Zustand 스토어
├── types/                  # TypeScript 타입 정의
├── PLAN.md                 # 전체 기획서
└── CLAUDE.md               # 이 파일
```

## 사용자 역할 (role)

- driver: 굴착기 기사
- manager: 소장 (일감 등록자)
- admin: 관리자

## 장비 종류 (equipment_code)

- 008: 008 (미니)
- 017: 017
- 035: 035
- 02: 02
- 3w: 3w (휠)
- 6w: 6w (휠)
- 8w: 8w (휠)
- 10t: 10t

## 일감 유형 (job_type)

- civil: 일반 토목
- demolition: 철거

## 코딩 규칙

- 신규 파일 작성 시: 항상 전체 코드 작성
- 기존 파일 수정 시: 수정 부분만 작성 (토큰 절약)
- TypeScript strict 모드 사용
- 컴포넌트는 함수형으로 작성
- 서버 컴포넌트와 클라이언트 컴포넌트를 명확히 구분
- 'use client' 는 꼭 필요한 경우에만 사용
- 에러 처리는 항상 포함
- 주석은 한국어로 작성
- API Routes는 app/api/ 하위에 작성
- Supabase 클라이언트는 lib/supabase/ 에서 import

## 캐싱 전략 (Next.js 16 cacheComponents)

- `next.config.mjs`에 `cacheComponents: true` 활성화
- 공개 데이터: `lib/utils/jobs-cache.ts`에서 `"use cache"` + `cacheLife` + `cacheTag` 사용
  - `getCachedJobsFirstPage()` — `cacheLife('seconds')`, `cacheTag('jobs')`
  - `getCachedJobDetail(id)` — `cacheLife('minutes')`, `cacheTag('jobs')`
- `createPublicClient()`: cookies() 없음 → "use cache" 함수에서 전용 사용
- `createClient()`: `'use no-store'` 선언 → 호출하는 모든 서버 컴포넌트를 자동 dynamic 처리
- 캐시 무효화: `revalidateTag('jobs', 'max')` (Next.js 16은 두 번째 인자 필수)
- 인증 필요 페이지: force-dynamic 제거 → createClient()의 use no-store로 자동 처리
- 사용자별 UI(`UserJobSection`): 'use client' + useAuthStore로 클라이언트에서 처리
- 채팅/알림: Supabase Realtime

## Supabase 관련

- 클라이언트 사이드: createBrowserClient
- 서버 사이드: createServerClient
- RLS 정책으로 역할별 접근 제어
- Realtime으로 채팅, 알림 구현

## 작업 시 참고사항

- PLAN.md에 전체 기획, DB 설계, API 설계가 있다
- MVP 범위를 먼저 완성하고 v2 기능은 나중에 추가
- 페이지 단위로 하나씩 완성한다
- 작업 전 반드시 PLAN.md를 참고한다

## 브랜치 전략

- main: 배포용. 직접 커밋 금지. Vercel 자동 배포 연결.
- dev: 개발 통합 브랜치. 기능 완성 후 여기에 머지.
- feat/기능명: 기능 개발 (예: feat/login, feat/job-list)
- fix/버그명: 버그 수정 (예: fix/auth-redirect)

## 커밋 컨벤션

- feat: 새 기능
- fix: 버그 수정
- style: UI/스타일 수정
- refactor: 리팩토링
- chore: 설정, 패키지
- docs: 문서 수정
- 예시: feat: 일감 목록 무한스크롤 구현
- 커밋 메시지는 한국어로 작성

## 컴포넌트 규칙

- 서버 컴포넌트 기본, 'use client'는 꼭 필요할 때만
- props 타입은 interface로 정의 (type 말고)
- 컴포넌트 파일 상단에 역할 한 줄 주석 작성
- 스타일은 Tailwind만 사용 (인라인 style 금지)
- 로딩 상태와 에러 상태 UI 항상 포함

## 네이밍 규칙

- 컴포넌트 파일: PascalCase (JobCard.tsx)
- 훅 파일: camelCase + use 접두사 (useJobList.ts)
- 유틸 함수: camelCase (formatDate.ts)
- 타입/인터페이스: PascalCase (interface Profile)
- 상수: SCREAMING_SNAKE_CASE (EQUIPMENT_LABELS)
- DB 컬럼: snake_case (manager_id, pay_amount)
- 주석: 한국어

## 에러 처리 패턴

- API Route는 항상 try/catch 사용
- 에러 응답: { error: '한국어 메시지' } + HTTP 상태코드
- 성공 응답: { data: ... } (목록은 { data, count, page, limit })
- 401: 로그인 필요, 403: 권한 없음, 404: 없음, 409: 중복

## 금지 사항

- any 타입 사용 금지 (unknown 사용)
- console.log 금지 (console.error만 허용)
- 인라인 style 금지
- 신규 파일 외 전체 코드 불필요하게 반복 금지
- 하드코딩 금지 (상수는 types/index.ts에 정의)
- TODO 주석 남기기 금지 (구현하거나 삭제)

## 작업 완료 후 자동 문서 업데이트 규칙

**사용자가 별도로 요청하지 않아도** 커밋 완료 시 반드시 아래 네 곳을 자동 업데이트한다.

### Notion 링크

| 페이지 | Page ID | 용도 |
|--------|---------|------|
| Diggo 개발 로그 | `368da2371b5b8075b4cdc8a162ecc7c2` | 기술 기록, 트러블슈팅, 개발 일지 |
| 올인원 생산성 관리 시스템 | `40eda2371b5b839fa78f0163aea75a3e` | 프로젝트 관리, 작업 추가, 저널 |

1. **Notion — Diggo 개발 로그** (`368da2371b5b8075b4cdc8a162ecc7c2`)
   - ✅ 완료 섹션에 작업 내용 추가
   - 📅 개발 일지에 날짜 + 작업 내용 추가
   - 🐛 트러블슈팅 발생 시 기록
   - 📌 예정 항목에서 완료된 것 제거

2. **Notion — 올인원 생산성 관리 시스템** (`40eda2371b5b839fa78f0163aea75a3e`)
   - 작업 관리 시스템 DB에 완료된 작업 추가 (완료=true, 마감일, 프로젝트 연결)
   - 저널 "Diggo 개발 일지"에 당일 세션 일지 항목 추가
   - 예정 작업은 완료=false, Not started로 추가
   - 단순 마감일 있는 작업은 일일/주간 플래너에 자동 반영됨 (별도 작업 불필요)

3. **CLAUDE.md** — 새 트러블슈팅 패턴, 코딩 규칙 변경사항 추가

4. **PLAN.md** — 기술스택 변경, 작업 체크리스트 ⬜→✅, 아키텍처 변경 반영

## 작업 시작 전 체크리스트

- 반드시 작업 전 브랜치 확인: git branch
- 새 기능은 반드시 feat/기능명 브랜치에서 작업
- main, dev 브랜치에 직접 커밋 금지
- 브랜치 없이 작업 요청하면 먼저 브랜치 생성 안내해줘

## 언어

- 모든 응답과 주석은 한국어로 작성한다

## 트러블슈팅

### Supabase 회원가입 500 에러 — Database error saving new user

**증상**: `POST /auth/v1/signup` → 500, `{"error_code":"unexpected_failure","msg":"Database error saving new user"}`

**원인**: `handle_new_user` 트리거 함수에 `search_path`가 지정되지 않아, Supabase Auth 환경에서 `profiles` 테이블을 찾지 못해 실패.

**해결**: 트리거 함수 정의에 `set search_path = public` 추가

```sql
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
...
$$;
```

> Supabase에서 `security definer` 함수는 반드시 `set search_path = public`을 명시해야 Auth 환경에서 정상 동작한다.

### Supabase profiles 조회 403 에러

**증상**: `GET /rest/v1/profiles` → 403, role이 null이라 UI 업데이트 안 됨

**원인**: RLS 정책만 있고 `anon`/`authenticated` 롤에 테이블 SELECT 권한이 없음. SQL로 직접 테이블 생성 시 권한을 별도로 부여해야 함.

**해결**: Supabase SQL Editor에서 실행
```sql
grant select on profiles to anon, authenticated;
```

> Supabase UI로 테이블 생성 시 권한이 자동 부여되지만, SQL로 직접 생성하면 반드시 수동으로 grant 해야 한다.

### sonner 토스트에서 줄바꿈

**증상**: `\n` 문자가 줄바꿈으로 렌더링되지 않음

**해결**: 문자열 대신 JSX 사용
```tsx
toast.error(<>첫 번째 줄<br />두 번째 줄</>)
```

### AuthInitializer 전역 초기화 패턴

Supabase 인증 구독(`useAuth`)은 앱 전체에서 한 번만 호출해야 중복 API 요청이 없다.
`components/features/auth/AuthInitializer.tsx`를 만들고 `providers.tsx`에 삽입.
나머지 컴포넌트는 `useAuthStore()`로 Zustand 상태만 읽는다.

### useAuth — isLoading 빠른 해제

`onAuthStateChange`가 로컬 세션을 즉시 확인하므로, 프로필 fetch 완료를 기다리지 않고 세션 확인 직후 `setIsLoading(false)` 호출.
프로필(role)은 백그라운드에서 별도 fetch해 store에 업데이트한다.

### Supabase 테이블 권한 없음 — 42501

**증상**: API 호출 시 500, 서버 로그에 `permission denied for table [테이블명] (code: 42501)`

**원인**: SQL로 직접 생성한 테이블은 `authenticated` 롤에 모든 권한이 자동 부여되지 않음. SELECT / INSERT / UPDATE / DELETE 각각 수동 grant 필요.

**해결**: Supabase SQL Editor에서 실행
```sql
GRANT SELECT, INSERT, UPDATE, DELETE ON public.jobs TO authenticated;
```

> SQL로 생성한 테이블은 작업에 필요한 모든 권한(SELECT / INSERT / UPDATE / DELETE)을 롤별로 명시적으로 부여해야 한다. 추가할 때마다 빠진 권한이 없는지 확인할 것.

### 카카오 로컬 API 403 — OPEN_MAP_AND_LOCAL 미활성화

**증상**: `/api/address/search` 호출 시 카카오 API에서 403 반환, 주소 검색 결과 없음

**원인**: 카카오 개발자 콘솔에서 해당 앱의 `지도/로컬(OPEN_MAP_AND_LOCAL)` 서비스가 활성화되어 있지 않음. REST API 키가 존재해도 서비스 미활성화 시 호출 불가.

**해결**: [카카오 개발자 콘솔](https://developers.kakao.com) → 앱 선택 → 활성화된 서비스 → `지도/로컬` 활성화

> 프로젝트마다 서비스를 개별 활성화해야 한다. 다른 프로젝트에서 활성화한 키는 해당 앱에서만 유효하므로, 새 프로젝트에는 반드시 별도로 활성화해야 한다.

### 카카오 REST API 키 — 서버 전용 처리

**증상**: `NEXT_PUBLIC_KAKAO_REST_API_KEY`를 클라이언트에서 직접 사용 시 키 노출 위험

**해결**: REST API 키는 `KAKAO_REST_API_KEY`(NEXT_PUBLIC 없이)로 환경변수 설정 후, API Route(`/api/address/search`)를 프록시로 두고 서버에서만 호출.

```
클라이언트 → /api/address/search?q=... → 서버에서 카카오 API 호출 → 결과 반환
```

> `NEXT_PUBLIC_` 접두사가 붙은 환경변수는 브라우저에 노출된다. 외부 API 키는 반드시 서버 전용 환경변수로 관리한다.

### KakaoMap SDK — 모달/드롭다운이 지도 뒤에 숨는 z-index 버그

**증상**: `fixed` / `absolute` 포지션 요소(모달, 드롭다운)가 카카오맵 위에 렌더링되지 않고 지도 뒤로 숨거나, 지도가 모달 위로 튀어나옴

**원인**: 카카오맵 SDK가 컨테이너 부모 요소에 `transform` CSS를 적용해 새로운 stacking context를 생성. `fixed` 포지션이 viewport 기준이 아닌 이 context 기준으로 계산되어 z-index가 의도대로 동작하지 않음.

**해결**: `createPortal(content, document.body)`로 렌더링 위치를 카카오맵 부모 DOM 트리 바깥으로 분리.

```tsx
import { createPortal } from 'react-dom'

return createPortal(
  <div className="fixed inset-0 z-50">...</div>,
  document.body
)
```

> 카카오맵이 있는 페이지에서 모달·드롭다운·토스트 등은 항상 `createPortal`을 사용할 것.

### 커스텀 드롭다운 — 옵션 클릭 시 선택 안 되고 닫히는 mousedown/click 레이스 컨디션

**증상**: 드롭다운 옵션을 클릭해도 선택되지 않고 드롭다운만 닫힘

**원인**: 바깥 클릭 감지에 `mousedown` 이벤트를 사용할 때, `mousedown`이 `click`보다 먼저 발화되어 드롭다운이 언마운트됨. 그 결과 옵션 버튼의 `onClick`이 발화되지 않음.

**해결**: 바깥 클릭 핸들러에서 드롭다운 내부 클릭은 무시하도록 `dropdownRef` 추가.

```tsx
const dropdownRef = useRef<HTMLDivElement>(null)

function onOutside(e: MouseEvent) {
  const t = e.target as Node
  if (!btnRef.current?.contains(t) && !dropdownRef.current?.contains(t)) {
    setIsOpen(false)
  }
}
document.addEventListener('mousedown', onOutside)
```

> `btnRef`만 체크하고 `dropdownRef`를 빠뜨리면 이 버그가 반드시 발생한다.

### 커스텀 드롭다운 — stacking context에 막혀 드롭다운이 보이지 않는 버그

**증상**: 드롭다운 버튼 클릭 시 드롭다운이 열리지 않거나 보이지 않음

**원인**: 부모 요소의 `overflow: hidden`, `transform`, `position` 등이 새 stacking context를 형성해 드롭다운이 잘리거나 다른 요소 뒤에 숨음.

**해결**: `createPortal` + `getBoundingClientRect()`로 버튼 위치를 계산해 `document.body`에 절대좌표로 렌더링.

```tsx
function openDropdown() {
  const rect = btnRef.current?.getBoundingClientRect()
  if (!rect) return
  setDropdownPos({ top: rect.bottom + window.scrollY + 4, left: rect.left + window.scrollX })
  setIsOpen(true)
}

// portal로 렌더링
createPortal(
  <div style={{ position: 'absolute', top: dropdownPos.top, left: dropdownPos.left, zIndex: 9999 }}>
    ...
  </div>,
  document.body
)
```

### jobs status CHECK 제약 조건 — 새 상태값 추가 시 DB 500 에러

**증상**: 새 `status` 값(예: `'settled'`)으로 PATCH 요청 시 500 에러 발생

**원인**: `jobs` 테이블의 `status` 컬럼에 CHECK 제약 조건이 있어 허용되지 않은 값은 DB에서 거부됨. TypeScript 타입과 프론트엔드 코드만 수정하면 DB에서 차단됨.

**해결**: 새 상태값 추가 시 반드시 Supabase SQL Editor에서 제약 조건도 갱신.

```sql
ALTER TABLE jobs
  DROP CONSTRAINT IF EXISTS jobs_status_check;

ALTER TABLE jobs
  ADD CONSTRAINT jobs_status_check
    CHECK (status IN ('open', 'closed', 'in_progress', 'completed', 'settled'));
```

> `types/index.ts`의 `JobStatus` 타입 변경 시 DB CHECK 제약 조건도 반드시 함께 변경할 것.

### 공용 일감 목록 — 날짜 지난 open 일감이 "마감"으로 표시되며 노출

**증상**: 공용 목록(`/jobs`)에 "마감" 표시된 카드가 노출됨

**원인**:
1. API 기본 필터가 `status IN ('open', 'closed')`여서 마감 일감까지 포함됨
2. `work_date`가 오늘 이전인 `open` 일감은 `JobCard`에서 effectiveStatus 계산으로 "마감" 표시됨

**해결**: 공용 목록 API와 SSR 프리페치에 `status = 'open' AND work_date >= today` 조건 적용. 개인 대시보드(`/api/jobs/mine`)는 상태 필터 없이 전체 유지.

```typescript
// /api/jobs/route.ts — 공용 목록 기본 필터
const today = new Date().toISOString().split('T')[0]
query = query.eq('status', 'open').gte('work_date', today)

// /api/jobs/mine/route.ts — 상태 필터 없음 (전체 상태 조회)
```

> 공용 탐색 화면과 개인 대시보드의 필터링 조건을 반드시 분리해야 한다.

### 금액 컬럼 int4 overflow — 큰 금액 INSERT 시 DB 500 에러

**증상**: 금액 입력 후 저장 시 500 에러 발생 (특히 10억 이상)

**원인**: Supabase PostgreSQL `int4` 컬럼의 최대값은 2,147,483,647. 클라이언트에서 최대값 제한 없이 전송하면 DB에서 overflow 에러 발생.

**해결**: 클라이언트 입력 시 999,999,999 이하로 클램프 처리.

```typescript
const clamped = num > 999_999_999 ? 999_999_999 : num
```

> `int4` 컬럼을 사용하는 금액 필드는 반드시 클라이언트에서 최대값을 제한해야 한다. 서버 유효성 검사에도 동일 조건 추가.

### 달력 셀 대형 금액 레이아웃 깨짐 — 컴팩트 포맷으로 해결

**증상**: 달력 셀에 "1,200,000원" 같은 긴 금액이 셀 밖으로 넘쳐 레이아웃 붕괴

**원인**: 달력 셀은 공간이 매우 협소해 전체 금액 문자열을 수용 불가.

**해결**: 단위 축약 포맷 함수(`formatKRWCompact`, `formatCellBadge`) 사용. 셀 배지에는 "1만", "123만", "1.0억" 형태로 표시.

```typescript
// 달력 배지용 (부호 포함, "원" 없음)
function formatCellBadge(amount: number): string {
  const abs = Math.abs(amount)
  const sign = amount >= 0 ? '+' : '-'
  if (abs >= 100_000_000) return `${sign}${(abs / 100_000_000).toFixed(1)}억`
  if (abs >= 10_000) return `${sign}${Math.round(abs / 10_000)}만`
  return `${sign}${abs.toLocaleString()}`
}
```

> 공간이 제한된 UI(달력 셀, 배지, 카드 한 줄)에서는 항상 컴팩트 포맷을 사용할 것. `truncate` + `whitespace-nowrap`만으로는 레이아웃이 보장되지 않는다.

### 비밀번호 찾기 — 미가입 이메일도 성공 화면으로 전환되는 버그

**증상**: 가입되지 않은 이메일 입력 시에도 "메일을 확인해 주세요" 성공 화면으로 전환됨

**원인**: Supabase의 "Protect against user enumeration attacks" 옵션이 기본 On. 이 상태에서 `supabase.auth.resetPasswordForEmail()`은 이메일 존재 여부와 무관하게 항상 `error: null`을 반환하도록 설계됨.

**해결**: 클라이언트에서 직접 `resetPasswordForEmail`을 호출하지 않고, API Route를 통해 서버에서 먼저 유저 존재 여부를 확인.

```typescript
// app/api/auth/reset-password/route.ts
// Supabase admin REST API로 이메일 존재 여부 확인 (SDK의 getUserByEmail은 v2.105.4 미존재)
const checkRes = await fetch(
  `${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/admin/users?filter=${encodeURIComponent(email)}&per_page=5`,
  { headers: { apikey: SERVICE_ROLE_KEY, Authorization: `Bearer ${SERVICE_ROLE_KEY}` } }
)
const { users } = await checkRes.json()
const exists = Array.isArray(users) && users.some(u => u.email === email)
if (!exists) return NextResponse.json({ error: '가입되지 않은 이메일 주소입니다.' }, { status: 404 })
```

> `auth.admin.getUserByEmail()`은 `@supabase/supabase-js` v2.105.4에 존재하지 않는다. admin REST API를 직접 fetch해야 하며, `filter` 파라미터는 like 검색이므로 반환된 결과에서 정확한 이메일 일치 여부를 재확인해야 한다.

### Next.js 16 cacheComponents — force-dynamic 호환 불가

**증상**: `cacheComponents: true` 적용 후 빌드 시 "Route segment config 'dynamic' is not compatible with `nextConfig.cacheComponents`" 에러

**원인**: `cacheComponents` 모드에서는 `export const dynamic = 'force-dynamic'` 선언이 금지됨. 새로운 캐싱 패러다임과 구형 세그먼트 설정이 충돌.

**해결**: `force-dynamic` 전체 제거. `createClient()` 함수에 `'use no-store'` 선언 추가 → 이 함수를 호출하는 모든 서버 컴포넌트가 자동으로 uncached(dynamic) 처리됨.

```typescript
export async function createClient() {
  'use no-store'  // 이 함수를 호출하는 서버 컴포넌트 = 자동 force-dynamic
  const cookieStore = await cookies()
  // ...
}
```

### Next.js 16 cacheComponents — revalidateTag 두 번째 인자 필수

**증상**: `revalidateTag('jobs')` 호출 시 "Expected 2 arguments, but got 1" 타입 에러

**원인**: Next.js 16에서 `revalidateTag(tag, profile)` 시그니처로 변경됨. 두 번째 인자(cache life profile)가 필수.

**해결**: `revalidateTag('jobs', 'max')` 형태로 두 번째 인자 추가.

### Next.js 16 cacheComponents — "use cache" 활성화 플래그명 변경

**증상**: `experimental.dynamicIO: true` → "Unrecognized key", `experimental.cacheComponents: true` → "has been moved"

**원인**: Next.js 버전마다 플래그명이 달라짐.
- Next.js 15 일부: `experimental.dynamicIO`
- Next.js 16: `cacheComponents` (experimental 바깥으로 승격)

**해결**: `next.config.mjs`에서 최상위에 `cacheComponents: true` 선언.

```javascript
const nextConfig = {
  cacheComponents: true,  // experimental 아님
  // ...
}
```

### Next.js 16 — params가 Promise 타입으로 변경

**증상**: 라우트 핸들러/페이지에서 `params.id` 접근 시 타입 에러 또는 런타임 에러

**원인**: Next.js 15/16에서 `params`가 `{ id: string }` → `Promise<{ id: string }>`로 변경됨.

**해결**: 타입 선언 변경 + `await params` 추가.

```typescript
// 변경 전
export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const id = params.id

// 변경 후
export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
```

> 동적 라우트를 가진 모든 page.tsx, route.ts 파일에 동일하게 적용해야 한다.

### Next.js 16 cacheComponents — Uncached data outside Suspense 빌드 에러

**증상**: `cacheComponents: true` 후 빌드 시 "Uncached data was accessed outside of <Suspense>" 에러

**원인**: `cacheComponents` 모드에서는 cookies() 등 동적 데이터를 접근하는 서버 컴포넌트가 Suspense 경계 안에 있어야 함. 루트 레이아웃의 `{children}`이 Suspense 없이 렌더되면 해당 페이지 전체가 에러.

**해결**: 루트 `layout.tsx`의 `children`을 `<Suspense>`로 감싸기.

```tsx
// app/layout.tsx
<Providers>
  <Suspense>{children}</Suspense>
</Providers>
```

### SSR 정렬과 클라이언트 re-fetch 정렬 불일치 — staleTime 만료 후 리스트 순서 교체

**증상**: `/jobs` 페이지 진입 30초 후 포커스 전환 시 일감 목록 순서가 갑자기 바뀜

**원인**: 서버 프리페치(`prefetchInfiniteQuery`)는 `created_at DESC`(최신 등록순)으로 정렬하지만, 클라이언트 `DEFAULT_FILTERS.sortBy = 'deadline'`(마감임박순, `work_date ASC`)이어서 두 정렬 기준이 달랐다. TanStack Query의 `staleTime: 30s` 만료 후 포커스 이벤트가 발생하면 클라이언트가 `/api/jobs?sortBy=deadline`으로 재fetch하여 서버에서 내려온 초기 데이터와 순서가 교체됨. Hydration 직후 즉각 발생하는 현상이 아니라 staleTime 만료 시점에 트리거되는 버그.

**해결**: `lib/utils/jobs-cache.ts`의 `getCachedJobsFirstPage()`에서 `order('work_date', { ascending: true })`로 통일. 서버 프리페치와 클라이언트 re-fetch가 동일한 정렬 기준을 사용하므로 순서 교체 없음.

```typescript
// 변경 전 (서버 프리페치)
.order('created_at', { ascending: false })  // 최신 등록순

// 변경 후 (DEFAULT_FILTERS.sortBy = 'deadline'과 일치)
.order('work_date', { ascending: true })    // 마감임박순
```

> 서버 SSR 프리페치와 클라이언트 TanStack Query의 `queryKey`, `정렬 기준`, `필터 조건`이 완전히 일치해야 한다. 불일치 시 staleTime 만료 후 리스트가 교체되는 UX 버그 발생.

### 장부 API endDate KST 오프-바이-원 버그 — 월말 일감 미표시

**증상**: 6월 달력에서 6월 29~30일 일감이 달력 리본에 미표시

**원인**: `new Date(year, month, 0).toISOString().split('T')[0]`는 UTC 기준으로 ISO 문자열을 생성하는데, KST(UTC+9)에서 자정(00:00 KST = 전날 15:00 UTC)에 실행하면 하루 일찍 반환됨. 예를 들어 6월 마지막 날 계산 시 `2026-06-29`가 반환되어 30일 일감이 범위에서 제외됨.

**해결**: `toISOString()` 대신 `getDate()` + 직접 문자열 조합.

```typescript
// 변경 전 (KST에서 하루 밀릴 수 있음)
const endDate = new Date(year, month, 0).toISOString().split('T')[0]

// 변경 후 (항상 정확한 마지막 날)
const lastDay = new Date(year, month, 0).getDate()
const endDate = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`
```

> `new Date(...).toISOString()`은 UTC 변환이 포함되므로 KST 환경에서 날짜 경계 계산에 절대 사용하지 말 것. 날짜 문자열이 필요할 때는 항상 `getFullYear/getMonth/getDate` + 직접 문자열 조합을 사용한다.

### 채팅 배차 기사의 applied_equipment_code null — 달력/목록 장비 표시 누락

**증상**: 채팅으로 배차된 기사의 일감이 달력 리본에 미표시되거나, DriverApplicationsList에서 장비 뱃지가 미표시됨

**원인**: 소장이 채팅 ⋮ 메뉴의 "배치 수락"으로 배차하면 `applications.applied_equipment_code`와 `equipment_id`가 모두 null. 일반 지원 흐름(기사가 장비 선택 후 지원)에서만 이 필드가 채워짐.

**해결**: `applied_equipment_code → equipment.model_code → job.equipment_codes[0]` 순서로 fallback 체인 적용.

```typescript
// buildIncomeEntries (lib/utils/ledger.ts)
const eqCode = (a.applied_equipment_code as EquipmentCode | null)
  ?? a.equipments?.model_code
  ?? (job.equipment_codes?.[0] as EquipmentCode | undefined)
  ?? null

// DriverApplicationsList
const displayCode = (applied_equipment_code ?? equipment?.model_code ?? job.equipment_codes?.[0] ?? null) as EquipmentCode | null
```

> 채팅 배차와 일반 지원 배차는 `applied_equipment_code` 존재 여부가 다르다. 장비 코드를 사용하는 모든 곳에 fallback 체인을 반드시 적용해야 한다.

### 수동 수입(category='수입') 지출 집계 버그 — 세 곳 동시 수정 필요

**증상**: 수동 수입 내역 추가 시 월 요약 카드에서 수익이 아닌 지출로 표시됨 (또는 일부 위젯만 올바르게 표시됨)

**원인**: `ledger_expenses` 테이블에 `category='수입'`으로 수동 수입을 저장하는 구조. 집계 로직이 세 곳에 분산되어 있어 한 곳만 수정하면 다른 곳에서 불일치가 발생함:
1. `lib/utils/ledger.ts` `buildMonthData` — 월 전체 집계
2. `components/features/ledger/LedgerDayPanel.tsx` `computePanelNet` — 특정 날짜 순수익
3. `app/mypage/ledger/LedgerClientPage.tsx` `summaryValues` — 요약 카드 표시값

**해결**: 세 곳 모두에서 `category === '수입'` 여부를 체크해 분기.

```typescript
// buildMonthData — '수입' 카테고리는 totalExpense 대신 totalIncome에 가산
if (entry.category === '수입') {
  day.totalIncome += Number(entry.amount) || 0
} else {
  day.totalExpense += Number(entry.amount) || 0
}

// computePanelNet (소장) — manualInc(수동 수입) 별도 집계 후 포함
const raw = role === 'manager'
  ? manualInc - jobPay - actualExp
  : jobIncome + manualInc - actualExp
return raw || 0  // -0 방지

// summaryValues (소장)
income: displayData.totalIncome,  // 수동 수입 포함된 값 사용
net: displayData.totalIncome - displayData.totalManagerExpense,
```

> `ledger_expenses`에 수입/지출을 함께 저장하는 구조는 집계 로직 3곳을 반드시 함께 수정해야 한다. 한 곳만 고치면 화면에 따라 수치가 달라지는 혼란이 발생한다.

### Supabase Realtime UPDATE — REPLICA IDENTITY DEFAULT에서 payload.new 컬럼 누락

**증상**: UPDATE 이벤트(is_deleted, is_read 등 단일 컬럼 변경)가 상대방 화면에 실시간 반영되지 않음

**원인**: `REPLICA IDENTITY DEFAULT`(기본값) 환경에서 `payload.new`는 PK(`id`)와 **실제로 변경된 컬럼만** 포함한다. `room_id` 등 변경되지 않은 컬럼은 payload에 없어서 `undefined`가 됨. 따라서 `updated.room_id !== room.id` 조건이 항상 `true`가 되어 early return → `setMessages` 미호출 → 실시간 미반영.

**해결**: `room_id` 체크 대신 메시지 ID가 현재 state에 존재하는지 확인.

```typescript
// 변경 전 (room_id가 payload에 없으면 undefined → 항상 early return)
if (updated.room_id !== room.id) return
setMessages(prev => prev.map(m => m.id === updated.id ? { ...m, ...updated } : m))

// 변경 후 (ID 존재 여부로 귀속 판단)
setMessages(prev => {
  if (!prev.some(m => m.id === updated.id)) return prev
  return prev.map(m => m.id === updated.id ? { ...m, ...updated } : m)
})
```

> `REPLICA IDENTITY FULL`을 설정하면 모든 컬럼이 payload에 포함되어 filter도 동작하지만, 설정하지 않은 환경에서는 반드시 ID 기반 존재 확인으로 대체해야 한다.

### 채팅 말풍선 flex-row-reverse + 삭제버튼 레이아웃 버그 — 타임스탬프가 버블과 멀어짐

**증상**: 내 메시지(isMine) 타임스탬프가 말풍선에서 ~40px 이상 떨어져 표시됨

**원인**: 외부 row와 bubble-wrapper 모두 `flex-row-reverse`를 사용하면, bubble-wrapper 내부 DOM 순서 `[bubble][delete-btn]`이 시각적으로 `[delete-btn][bubble]`로 반전됨. 외부 row까지 반전되면 전체 시각 순서가 `[timestamp][delete-btn(invisible, ~28px)][bubble][spacer]`가 되어 delete 버튼이 timestamp와 bubble 사이에 끼어 ~42px 갭 발생.

**해결**: isMine 메시지 외부 row에서 `flex-row-reverse` 제거, `justify-end`로 교체. DOM 순서를 `[timestamp][bubble-wrapper]`로 배치. bubble-wrapper 내부도 `flex-row`로 변경해 bubble 먼저, delete 버튼은 오른쪽(outer edge)에 배치.

```tsx
// 변경 전: flex-row-reverse 이중 적용 → 타임스탬프-버블 사이에 삭제버튼 개입
<div className="flex items-end gap-2 flex-row-reverse">
  <div className="flex items-end gap-1.5 flex-row-reverse max-w-[70%]">
    <div>bubble</div>
    <button>delete</button>  {/* 시각적으로 bubble 왼쪽에 위치 */}
  </div>
  <div>timestamp</div>
</div>

// 변경 후: justify-end + 정방향 DOM 순서
<div className="flex items-end justify-end gap-1.5">
  <div>timestamp</div>  {/* DOM 먼저 → 시각적으로 bubble 왼쪽 */}
  <div className="flex items-end gap-1.5 max-w-[70%]">
    <div>bubble</div>
    <button>delete</button>  {/* 오른쪽(outer edge) */}
  </div>
</div>
```

> `flex-row-reverse`를 중첩 사용하면 invisible 요소(opacity-0)가 레이아웃 공간을 차지해 예기치 않은 간격이 생긴다. isMine 우측 정렬은 `justify-end`로 처리하고 DOM 순서는 시각 순서와 일치시켜야 한다.

### 채팅 말풍선 텍스트 세로 쪼개짐 — max-w % CSS 순환 의존성

**증상**: 짧은 메시지("뭐요?" 등)가 한 글자씩 세로로 쌓여 렌더링됨

**원인**: `max-w-[68%]`를 flex 래퍼 내부 div에 적용하면 % 기준이 래퍼 자체 너비가 되는데, 래퍼 너비는 자식에 의해 결정되는 순환 의존성 발생 → 브라우저가 너비를 거의 0으로 계산.

**해결**: `max-w-[70%]`를 row의 **직계 자식**(flex 아이템)에 적용. 버블 div에는 `min-w-[50px]` + `whitespace-pre-wrap` + `break-words` 추가.

```tsx
// 변경 전: max-w가 내부 div에 → % 기준 불확정
<div className="flex items-end gap-1.5">  {/* 래퍼: 너비 불확정 */}
  <div className="max-w-[68%]">bubble</div>  {/* 68% of 불확정 = ~0 */}
</div>

// 변경 후: max-w를 row 직계 자식(래퍼)에 적용
<div className="max-w-[70%] min-w-0 flex items-end gap-1.5">  {/* row 너비 기준 % */}
  <div className="min-w-[50px] whitespace-pre-wrap break-words">bubble</div>
</div>
```

> flex 컨테이너 내부에서 % 기반 max-w를 쓸 때는 항상 "무엇의 %인가"를 확인해야 한다. 부모가 flex 아이템이면서 명시적 너비가 없으면 순환 의존성이 발생한다.

### Supabase reviews 테이블 — service_role SELECT 권한 누락 (42501)

**증상**: `adminClient.from('reviews').select(...)` 실행 시 `permission denied for table reviews (code: 42501)`

**원인**: SQL로 직접 생성한 `reviews` 테이블에 `service_role`의 SELECT 권한이 자동 부여되지 않음. `authenticated` 롤과 달리 `service_role`도 명시적 grant가 필요하다.

**해결**: Supabase SQL Editor에서 실행
```sql
GRANT SELECT ON public.reviews TO service_role;
```

> SQL로 생성한 테이블은 `authenticated`뿐 아니라 `service_role`에도 필요한 권한을 별도로 부여해야 한다. admin 클라이언트가 bypass RLS를 하더라도 테이블 자체의 GRANT 권한은 별개다.

### Supabase PostgREST embedded join — 동일 테이블 다중 FK 모호성

**증상**: `reviews` 테이블에서 `profiles`를 두 FK(`reviewer_id`, `reviewee_id`)로 참조할 때 join 결과가 `null` 또는 0건

**원인**: PostgREST가 `profiles` 테이블로의 관계가 둘 이상이라 어느 FK를 사용할지 알 수 없어 "more than one relationship found" 에러를 내며 `data: null` 반환. `!컬럼명` 또는 `!제약조건명` hint를 써도 Supabase 버전이나 마이그레이션 방식에 따라 불안정함.

**해결**: embedded join을 포기하고 별도 쿼리 후 JS에서 수동 병합.

```typescript
// 1단계: reviews 단순 fetch (FK 컬럼 포함)
const { data: rawReviews } = await adminClient
  .from('reviews')
  .select('id, rating, comment, created_at, reviewer_id, reviewee_id, job_id')
  .lte('rating', 2)

// 2단계: 관련 ID 수집 후 profiles, jobs 별도 fetch
const allProfileIds = [...new Set([...reviewerIds, ...revieweeIds])]
const { data: reviewProfiles } = await adminClient
  .from('profiles').select('id, name, role').in('id', allProfileIds)

// 3단계: Map 생성 후 JS에서 병합
const profileMap = Object.fromEntries(reviewProfiles.map(p => [p.id, p]))
const disputes = rawReviews.map(r => ({
  ...r,
  reviewer: r.reviewer_id ? profileMap[r.reviewer_id] ?? null : null,
  reviewee: r.reviewee_id ? profileMap[r.reviewee_id] ?? null : null,
}))
```

> 같은 테이블을 두 개 이상의 FK로 참조하는 경우 PostgREST join은 신뢰할 수 없다. 별도 쿼리 + JS 병합이 가장 안정적이다.

### Next.js 16 cacheComponents + PPR — usePathname()이 Suspense 밖에서 prerender 실패

**증상**: `cacheComponents: true` 빌드 시 `/chats/[id]` 또는 기타 동적 라우트에서 "Uncached data was accessed outside of <Suspense>" 에러. Suspense 래퍼를 페이지에 추가해도 실패 반복.

**원인**: `usePathname()`은 Next.js 16 PPR 모드에서 "uncached dynamic data"로 분류됨. `usePathname()`을 사용하는 'use client' 컴포넌트(`NotificationInitializer` 등)가 `Providers`(루트 레이아웃) 안의 `{children}` 밖에 위치하면, Suspense 경계 없이 동적 데이터를 접근하는 것으로 인식되어 빌드 실패. `--debug-prerender` 플래그로 실제 원인 컴포넌트 확인 가능.

**해결**: `usePathname()` 제거 → 순수 클라이언트 헬퍼 함수로 교체.

```ts
// 변경 전 (PPR 빌드 실패)
import { usePathname } from 'next/navigation'
const pathname = usePathname()
if (pathname !== '/notifications') { ... }

// 변경 후 (PPR 호환)
const isOnNotificationsPage = () =>
  typeof window !== 'undefined' && window.location.pathname === '/notifications'
if (!isOnNotificationsPage()) { ... }
```

> `usePathname()`은 앱 전역 초기화 훅(`AuthInitializer`, `NotificationInitializer`)에서 사용하면 반드시 PPR 빌드 실패를 야기한다. 경로 감지가 클라이언트 전용이면 `window.location.pathname`으로 대체할 것.

### Next.js 16 cacheComponents — 동적 [id] 라우트 Suspense 래퍼 패턴

**증상**: `params`를 `await`하는 async 서버 컴포넌트(`/jobs/[id]`, `/chats/[id]` 등)가 PPR 빌드에서 "Uncached data outside Suspense" 에러.

**원인**: `cacheComponents: true` 모드에서 `await params`(동적 라우트 파라미터 접근)는 uncached dynamic data로 분류됨. 페이지 컴포넌트 자체가 async이면 Suspense 경계 없이 동적 데이터를 접근한 것으로 판단.

**해결**: 페이지를 sync 외부 컴포넌트(Suspense 래퍼) + async 내부 컴포넌트로 분리.

```tsx
// 변경 전 (PPR 빌드 실패)
export default async function JobDetailPage({ params }: Props) {
  const { id } = await params
  const job = await getCachedJobDetail(id)
  return <div>...</div>
}

// 변경 후 (PPR 성공 — ◐ Partial Prerender)
export default function JobDetailPage({ params }: Props) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50" />}>
      <JobDetailContent params={params} />
    </Suspense>
  )
}

async function JobDetailContent({ params }: Props) {
  const { id } = await params
  const job = await getCachedJobDetail(id)
  return <div>...</div>
}
```

> `await params`가 있는 모든 동적 라우트 페이지는 이 패턴을 적용해야 한다. fallback에는 레이아웃 시프트를 방지할 동일 높이의 빈 div를 사용한다.

### 카드 컴포넌트 — 중첩 Link(nested anchor) + 내부 프로필 링크 패턴

**증상**: 카드 전체를 클릭하면 이동하고, 카드 내부에 별도 링크(예: 소장/기사 프로필)도 있어야 하는 경우 nested `<a>` 태그 HTML 에러 발생

**원인**: Next.js `<Link>`는 `<a>` 태그로 렌더링된다. 외부 `<Link>`(카드 전체) 안에 내부 `<Link>`(프로필)를 넣으면 `<a>` 안에 `<a>`가 생겨 HTML 규격 위반 → 브라우저가 DOM을 잘못 파싱, 클릭 이벤트 버블링 오동작.

**해결**: 외부 `<Link>`를 `'use client'` + `useRouter` + `<div onClick>`으로 교체. 내부 링크에는 `onClick={(e) => e.stopPropagation()}` 추가.

```tsx
'use client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export function JobCard({ job }: Props) {
  const router = useRouter()

  return (
    // 외부: div + useRouter (Link 아님)
    <div
      onClick={() => router.push(`/jobs/${job.id}`)}
      className="cursor-pointer ..."
    >
      {/* 내부: 프로필 링크 — stopPropagation으로 카드 클릭 차단 */}
      <Link
        href={`/profiles/${job.profiles.id}`}
        onClick={(e) => e.stopPropagation()}
        className="..."
      >
        {job.profiles.name}
      </Link>
    </div>
  )
}
```

> 카드 전체 클릭 + 내부 링크가 공존하는 패턴에서는 항상 이 방식을 사용한다. `'use client'`와 `useRouter`가 필요하므로, 해당 컴포넌트가 서버 컴포넌트였다면 클라이언트 컴포넌트로 전환이 필요하다.
