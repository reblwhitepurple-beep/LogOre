# Log Ore · Google 로그인 및 클라우드 저장 설정

이 저장소의 게임은 GitHub Pages에서 실행하고, Supabase Auth + Database로 플레이어별 진행도를 보관합니다.

## 준비할 파일
- `index.html`: 제공된 Log Ore 클라우드 저장 버전을 저장소 루트에 업로드
- `supabase-config.js`: Supabase Project URL과 공개 Publishable/anon key 입력
- `supabase/schema.sql`: Supabase SQL Editor에서 실행
- `Log Ore Icon.png`, `Log Ore.ico`: 게임 아이콘 파일(선택)

## 1. Supabase 프로젝트 설정
1. https://supabase.com/dashboard 에서 프로젝트 생성
2. Project Settings → API에서 Project URL과 Publishable key(또는 legacy anon key) 복사
3. `supabase-config.js`의 `url`, `anonKey` 값을 변경
4. `service_role` 또는 secret key는 절대 브라우저 파일이나 저장소에 넣지 말 것

## 2. 데이터베이스 설정
Supabase Dashboard → SQL Editor에서 `supabase/schema.sql` 전체를 실행합니다. 이 스크립트는 `player_saves` 테이블과 계정별 Row Level Security 정책을 만듭니다.

## 3. Google OAuth
1. Google Cloud Console에서 Web application OAuth Client ID 생성
2. Authorized redirect URI에 `https://<project-ref>.supabase.co/auth/v1/callback` 등록
3. Supabase Dashboard → Authentication → Sign In / Providers → Google에서 Google Client ID와 Client Secret 입력 후 활성화
4. Supabase Dashboard → Authentication → URL Configuration의 Site URL 및 Redirect URLs에 GitHub Pages 주소 등록
   이 저장소의 예상 주소: `https://reblwhitepurple-beep.github.io/LogOre/`

## 4. GitHub Pages
Repository Settings → Pages → Deploy from a branch → `main` / `/(root)` 설정. 이후 `index.html`로 접속합니다. 로컬 `file://` 실행은 Google OAuth를 지원하지 않습니다.

## 저장 방식
- 로그인 직후 계정별 저장 데이터 불러오기
- 화면 변경 후 자동 저장 + 12초 주기 백업
- 로그아웃/계정 전환 전 저장 시도
- 나무·광물의 DOM 오브젝트는 재접속 시 다시 생성

중요: 이 싱글플레이 저장은 클라이언트에서 JSON을 생성하므로, 플레이어 간 행 분리는 RLS로 보호하지만 클라이언트 코드를 수정하는 본인의 진행도 변조까지 막지는 않습니다.
