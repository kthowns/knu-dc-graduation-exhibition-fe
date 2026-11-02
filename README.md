# KNU DC Graduation Exhibition

- 국립공주대학교 디자인컨버전스학과 졸업전시 웹사이트
- 기술 스택: Next.js 16.4.3 · React 19 · TypeScript · Tailwind CSS 4
- 실행 환경: Node.js 24 · npm
- 배포 환경: 자체 서버 · Docker Compose · GHCR · GitHub Actions

## 개발 방식

- Trunk-Based Development(TBD): 짧은 수명의 작업 브랜치와 PR을 활용해 `main`에 자주 통합
- 통합 기준 브랜치: `main` · 별도 `develop` 브랜치 없이 운영
- 작업 흐름: 최신 `main`에서 작업 브랜치 생성 → 작은 변경 단위로 구현·검증 → PR → `main` 병합
- 브랜치 이름: `<type>/<short-kebab-case-description>` · 예: `fix/designer-phone-format`
- PR 검증: GitHub Actions에서 lint·빌드 실행 · 검증 결과 확인 후 병합
- 배포: `main`에 병합하면 자체 서버 배포 워크플로 실행

## 코드 구조

```text
app/                         # URL · 페이지 구성 · 페이지 스타일
  _components/               # 스플래시 전용 UI
  about/_components/         # About 전용 UI
  welcome/_components/       # 독립 초대장 인트로 · 소개 · 일정 · 오시는 길 사본
  home/_components/          # 홈 전용 UI
  designers/
    _components/             # 디자이너 목록 UI · 서버 데이터 연결
    _lib/                    # 목록 페이지 요청 · 무한 스크롤
    [designerId]/_components/ # 부스 사진 슬라이드 · 이미지 · 오류 안내
  projects/                 # 프로젝트 목록 · 검색 · 필터 · 상세 미디어 화면
  projects-data/            # 프로젝트 목록 후속 조회 Route Handler
  project-tags-data/        # 해시태그 후속 조회 Route Handler
  designers-data/            # 디자이너 목록 후속 조회 Route Handler
  api/health/                # 컨테이너 헬스 체크
components/layout/           # 공통 헤더 · 푸터 · 해당 스타일
data/http/                   # 공통 HTTP 요청 · 오류 처리
data/datasources/            # 도메인별 API 요청 · DTO
data/repositories/           # 화면용 데이터 변환 · 조회 조합
types/                       # 공유 타입
public/                      # 이미지 · 폰트
```

- 페이지 전용 UI: 해당 라우트의 `_components/`에 배치
- 공통 UI: 루트 `components/`에 배치
- 데이터 흐름: 페이지 → Repository → Datasource → HTTP
- Datasource: API 요청과 DTO · Repository: 화면용 모델 변환과 조회 조합
- 현재 연동 도메인: 교수 · 위원회 · 디자이너 · 프로젝트 · 해시태그
- 디자이너 목록·상세는 실제 API 데이터 사용
- Designers·Projects는 새로고침·메뉴 진입 시 검색·필터·정렬을 초기화하며 상세에서 뒤로 돌아오면 이전 탐색 상태를 유지
- 프로젝트 목록은 20개씩 조회하며 검색·유형·태그·정렬 조건 변경 시 첫 페이지부터 조회
- 프로젝트 해시태그는 API 응답 순서를 유지하고 한 줄 드래그·화살표 스크롤로 표시하며 오른쪽 끝에서 30개씩 추가 조회
- `/welcome`은 기존 인트로·About 컴포넌트를 가져오지 않는 독립 초대장으로, 준비 중 모드와 무관하게 공개하며 기존 메뉴에는 연결하지 않음

## 주요 경로

| 경로 | 화면 |
| --- | --- |
| `/` | 스플래시 애니메이션 · 준비 중 안내 |
| `/home` | 전시 홈 |
| `/about` | 전시 소개 |
| `/welcome` | 모바일 초대장 · 초대 인트로 후 전시 소개·일정·오시는 길·웹사이트 바로가기 표시 |
| `/designers` | 디자이너 목록 |
| `/designers/[designerId]` | 디자이너 상세 |
| `/projects` | 프로젝트 목록 · 제목 검색 · 유형/태그 필터 · 정렬 |
| `/projects/[projectId]` | 프로젝트 상세 · 이미지/YouTube 영상 · 디자이너 정보 |
| `/api/health` | 컨테이너 헬스 체크 |

## 개발 서버 실행

- 명령 실행 위치: 프로젝트 루트
- 의존성 설치 및 개발 서버 실행

```sh
npm ci
npm run dev
```

- 접속 주소: http://localhost:3000
- 코드 변경 시 자동 반영
- 환경 설정 필요 시 `.env.example`을 `.env`로 복사
- 기존 `.env` 보유 시 필요한 항목만 수정

```powershell
Copy-Item .env.example .env
```

## 로컬 Docker 실행

- 사전 준비: Node.js 24 · Docker Desktop 실행 · Linux 컨테이너 모드
- 실행 스크립트: [scripts/run-local.mjs](scripts/run-local.mjs)
- 기본 실행: `.env` 최초 자동 생성 → 이미지 빌드 → 컨테이너 실행·정상 상태 대기
- 기존 `.env` 유지 · 준비 중 모드 변경 시 해당 파일 수정
- 기본 접속 주소: http://localhost:3000

```sh
node scripts/run-local.mjs
```

| 작업 | 명령 |
| --- | --- |
| 소스 변경 후 빌드·실행 | `node scripts/run-local.mjs up` |
| .env 변경 반영 · 재빌드 없이 재생성 | `node scripts/run-local.mjs restart` |
| 로그 확인 | `node scripts/run-local.mjs logs` |
| 종료·컨테이너 삭제 | `node scripts/run-local.mjs down` |
| 사용법 확인 | `node scripts/run-local.mjs help` |

- 최초 실행: 이미지 빌드 필요 · `up` 사용
- 컨테이너 재생성 중 일시적인 접속 중단 가능

## 환경변수

| 변수 | 기본값 | 용도 |
| --- | --- | --- |
| `API_BASE_URL` | 설정 필요 | 서버 전용 백엔드 주소 · `/api/v1` 제외 |
| `MAINTENANCE_MODE` | `false` | 준비 중 모드 활성화 |
| `MAINTENANCE_OPEN_PATHS` | 빈 값 | 준비 중 모드에서 공개할 경로 |

- 전체 페이지 공개: `MAINTENANCE_MODE=false`
- 스플래시만 공개: 아래 설정 사용

```dotenv
MAINTENANCE_MODE=true
MAINTENANCE_OPEN_PATHS=
```

- 일부 페이지 공개: `MAINTENANCE_OPEN_PATHS=/home,/about`
- 목록만 공개: `/designers` 추가
- 상세 경로 공개: `/designers/*` 추가
- 일반 진입: 홈 공개 시 애니메이션 후 홈 이동, 비공개 시 준비 중 문구 표시
- 비공개 경로 진입: 요청 URL 유지 · 애니메이션 없이 준비 중 안내만 표시
- 설정 반영: 컨테이너 재생성 필요 · 이미지 재빌드 불필요
- 운영 설정 원본: GitHub Repository secret `ENV_FILE`
- 서버 `.env` 직접 수정 시: 다음 배포의 덮어쓰기 방지를 위해 `ENV_FILE`도 함께 수정

## 운영 배포

- 실행 조건: `main` push 또는 `main`에서 수동 실행
- 실행 순서: Docker 빌드 → GHCR 게시 → `.env`·Compose 업로드 → SSH 로그인 → 이미지 pull → 컨테이너 교체
- 이미지 주소: `ghcr.io/<owner>/<repository>/<IMAGE_NAME>:latest`
- 환경 파일: `ENV_FILE` 내용에 `REGISTRY`, `REPOSITORY`, `IMAGE_NAME`을 자동 추가
- Docker 실행: `sudo -n` 사용 · SSH 계정의 비밀번호 없는 sudo 실행 권한 필요
- 서버 사전 준비: Linux amd64 · Docker Engine · Docker Compose · 배포 디렉터리 · SSH 접근
- 외부 네트워크 사전 생성

```sh
docker network create dc-exhibition-fe-net
```

| 구분 | 로컬 | 운영 |
| --- | --- | --- |
| Compose 파일 | `compose.local.yml` | `compose.prod.yml` |
| 이미지 | 로컬 소스 직접 빌드 | GHCR 이미지 pull |
| 호스트 포트 | `3000:3000` 고정 | `3000:3000` 고정 |
| 네트워크 | Compose 기본 네트워크 | 외부 `dc-exhibition-fe-net` |
| 환경 파일 | `.env` | `.env` |

- 로컬·운영 컨테이너 이름: `dc-exhibition-fe` · 같은 Docker 호스트에서 동시 실행 불가
- Nginx 컨테이너 접근: 같은 네트워크의 `dc-exhibition-fe:3000`
- 헬스 체크: `/api/health` · 준비 중 모드와 무관하게 제공
- 자동 롤백·무중단 배포: 미지원
- 상세 구성: [배포 문서](documents/deployment.md)

### GitHub Repository secrets

- 등록 위치: Settings → Secrets and variables → Actions → Repository secrets

| 이름 | 값 |
| --- | --- |
| `SSH_HOST` | 서버 IP 또는 도메인 |
| `SSH_PORT` | SSH 포트 · 생략 시 22 |
| `SSH_USER` | SSH 배포 계정 |
| `SSH_PRIVATE_KEY` | SSH 개인 키 전체 |
| `WORK_DIRECTORY` | 서버 배포 디렉터리 절대 경로 |
| `IMAGE_NAME` | 이미지 이름 · 경로·태그 제외 |
| `ENV_FILE` | 앱 실행용 `.env` 내용 · 빈 값 불가 |
| `GHCR_USERNAME` | GHCR 로그인 계정 |
| `GHCR_PAT` | 배포 이미지를 읽을 수 있는 토큰 |

- `GITHUB_TOKEN`: GitHub Actions 자동 제공 · 수동 등록 불필요

## 검증

```sh
npm run lint
npx tsc --noEmit
npm run build
```

- CI 실행 조건: `main` 대상 PR 또는 수동 실행
- CI 검증 순서: `npm ci` → `npm run lint` → `npm run build`
- Next.js 빌드: TypeScript 검사 포함
- 단위 테스트: 별도 실행 명령 미등록
- CI·배포 워크플로: 독립 실행 · main 보호 규칙에서 PR 검사 필수화 필요

## 정적 파일

```text
public/
  fonts/             # 폰트·라이선스
  images/
    shared/          # 공통 이미지
    intro/           # 스플래시 이미지
    about/           # 전시 포스터·지도·소개 이미지
    designers/       # 디자이너 이미지
```

- URL: `public` 접두사 제외 · 예: `/images/intro/intro-folder-outline.svg`
- 파일명: 소문자 kebab-case
- 공통 이미지: `images/shared/` 배치
- 화면 전용 이미지: 해당 화면 디렉터리 배치
- 원본 이미지: 표시용 이미지와 구분하여 보존

## 프로젝트 규칙

- 작업 기준: [AGENTS.md](AGENTS.md) · [에이전트 작업 규칙](documents/agent-rules.md)
- PR 작성 기준: [PR 템플릿](.github/pull_request_template.md)
