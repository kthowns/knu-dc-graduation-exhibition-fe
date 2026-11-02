# 자체 서버 배포 초안

## 파일과 실행 흐름

- `Dockerfile`: Node 24 기반 standalone 프로덕션 이미지.
- `compose.local.yml`: 운영 이미지의 로컬 검증용. HMR 개발 서버가 아니며, 일반 개발은 `npm run dev`를 사용한다.
- `compose.prod.yml`: 레지스트리 이미지 실행용. `dc-exhibition-fe-net` 외부 Docker 네트워크에 연결하고 호스트·컨테이너 포트를 `3000:3000`으로 매핑한다.
- `.github/workflows/test-main.yml`: main 대상 PR 또는 수동 실행 → 의존성 설치 → lint → Next.js 빌드.
- `.github/workflows/deploy-main.yml`: main push 또는 main에서 수동 실행 → Docker 빌드·GHCR 게시 → SSH에서 Compose 실행.
- `scripts/deploy-main.sh`: 서버에서 GHCR 로그인 → Compose pull → up. SSH 액션의 script_path로 실행한다.

PR 검사는 `npm ci`, `npm run lint`, `npm run build`를 수행한다. Next.js 빌드에 타입 검사가 포함된다. 아직 단위 테스트 실행 명령은 없으므로 존재하지 않는 `npm test`를 호출하지 않는다.

두 워크플로는 독립적이다. 배포가 test 워크플로를 다시 호출하지 않으며, 이미지 압축·artifact 전달·컨테이너 HTTP 검사는 사용하지 않는다. main에는 PR 검사를 통과한 변경만 합치도록 브랜치 보호에서 `Test main / test` 검사를 필수로 지정한다. 실제 체크 이름은 첫 실행 후 GitHub 화면에서 확인한다. main 직접 push는 PR 검사를 실행하지 않지만 단일 배포 job에서 Docker 빌드가 실패하면 후속 단계는 실행되지 않는다.

## 로컬 검증

Docker Compose를 사용한다. 실행 전에 `.env.example`을 `.env`로 복사하고 로컬 검증에 필요한 값을 설정한다.

```sh
docker compose -f compose.local.yml up --build -d --wait --wait-timeout 120
docker compose -f compose.local.yml logs -f frontend
docker compose -f compose.local.yml down
```

기본 주소는 `http://localhost:3000`이다. 로컬·운영 모두 포트를 `3000:3000`으로 고정한다. 개발 서버와 로컬 Docker는 포트가 겹치므로 하나씩 실행한다. 둘 다 필수 `.env` 파일과 `restart: unless-stopped`를 사용한다. 로컬·운영은 다른 Compose 프로젝트 이름을 사용한다.

## 서버 사전 준비

현재 초안은 Linux amd64, Bash, Docker Engine, Docker Compose 2.24.0 이상을 가정한다. ARM 서버라면 이미지 플랫폼과 빌드 검증을 함께 변경해야 한다.

1. 배포 계정이 배포 디렉터리와 Docker에 접근할 수 있도록 설정한다.
2. 외부에서 SSH에 접근할 수 있도록 한다. GitHub-hosted runner의 접속이 허용되어야 한다.
3. `.env.example`을 기준으로 ENV_FILE secret을 등록한다. 워크플로가 `.env`를 생성하여 서버에 업로드한다. 지금은 주석만 있어도 된다.
4. 서버에 외부 네트워크 `dc-exhibition-fe-net`을 준비한다 (`docker network create dc-exhibition-fe-net`). Compose가 `.env`의 `REGISTRY`, `REPOSITORY`, `IMAGE_NAME`으로 이미지 주소를 구성한다.
5. 패키지 읽기 권한이 있는 GHCR_USERNAME, GHCR_PAT secrets를 등록한다. 배포 스크립트가 서버에서 GHCR에 로그인한다.
6. Nginx 도메인·TLS·프록시를 구성한다. 이 초안은 Nginx를 생성하거나 외부 HTTPS 응답을 검증하지 않는다. 스트리밍 응답을 위해 프록시 버퍼링 설정도 확인한다.

Nginx 컨테이너를 `dc-exhibition-fe-net`에 연결하면 `dc-exhibition-fe:3000`으로 접근할 수 있다. 백엔드 주소는 서버에서 접근 가능한 주소를 `API_BASE_URL`로 지정한다.

## GitHub 설정

예제와 동일하게 별도 Environment 없이 Repository secrets를 사용한다. 실제 배포는 아래 설정을 등록한 뒤 수행한다.

| 위치 | 이름 | 값 |
| --- | --- | --- |
| Repository secret | `ENV_FILE` | 앱 실행 환경 파일 내용 |
| Repository secret | `GHCR_USERNAME` | GHCR 읽기 계정 |
| Repository secret | `GHCR_PAT` | 패키지 읽기 토큰 |
| Repository secret | `SSH_HOST` | 서버 DNS 이름 또는 IPv4 주소 |
| Repository secret | `SSH_USER` | SSH 배포 계정 |
| Repository secret | `SSH_PRIVATE_KEY` | 배포 계정의 SSH 개인 키 |
| Repository secret | `SSH_PORT` | SSH 포트, 기본값 22 |
| Repository secret | `WORK_DIRECTORY` | 절대 배포 경로, 예: `/srv/dc-exhibition-fe` |

Compose 복사와 SSH 실행은 `appleboy/scp-action`, `appleboy/ssh-action`을 사용한다. `WORK_DIRECTORY`는 배포 계정이 쓸 수 있는 절대 경로를 지정한다.

GHCR 게시에는 기본 `GITHUB_TOKEN`과 워크플로의 `packages: write` 권한을 사용한다. 조직 정책에 따른 Packages 게시 허용 여부도 확인한다. 이미지 주소는 `ghcr.io/<소문자 owner>/<소문자 repository>/<IMAGE_NAME>:latest`이며, `IMAGE_NAME`은 Repository secret으로 등록한다. 빌드와 배포에 `latest` 태그만 사용한다. 배포할 때마다 서버에서 이미지를 pull하여 갱신한다.

## 환경변수와 비밀값

### About API

- `ENV_FILE` secret에 `API_BASE_URL`을 포함한다. 값은 `/api/v1`을 제외한 백엔드 주소다 (예: `http://backend:8080`).
- Next.js 서버가 교수 전체 목록과 위원회 팀·팀원을 요청마다 조회한다. 브라우저 공개 변수와 인증 토큰은 사용하지 않는다.
- 교수 목록은 모든 페이지를 조회하며 캠퍼스 필터를 사용하지 않는다. 연구실 주소가 `없음`이면 캠퍼스·연구실·연락처 대신 기존 외래교수 표시를 유지한다.
- API 오류·빈 목록은 각 섹션에서 표시한다. 샘플 명단으로 대체하지 않는다.
- 빌드 시 백엔드 연결은 필요하지 않다. 실행 시 프런트엔드 컨테이너에서 백엔드에 접근 가능해야 한다.

### 디자이너 목록 API

- 기존 `API_BASE_URL`을 사용해 `/api/v1/designers`를 20명씩 조회한다. 첫 페이지는 Next.js 서버에서 렌더링하고 이후에는 무한 스크롤로 추가한다.
- 검색·전공 필터·이름순 정렬은 API의 `keyword`, `majorType`, `sort`를 사용한다. 조건 변경 시 첫 페이지부터 다시 조회한다.
- 브라우저의 후속 조회는 `/designers-data`를 거치며 백엔드 주소는 서버 환경변수에서 읽는다. 백엔드 API의 `/api/` 경로와 충돌하지 않으며, 추가 조회 실패 시 기존 목록을 유지하고 재시도할 수 있다.
- 목록의 `BLACK` 아이콘을 기본으로, `HOVERED`를 hover·키보드 focus 시 사용한다. 누락·로딩 실패 시 기본 이미지 또는 placeholder로 대체한다.
- 이미지의 절대 URL은 그대로 사용하고, `/api/images/...` 같은 상대 경로는 `API_BASE_URL`을 기준으로 절대 URL로 해석하여 `next/image`에 전달한다. 별도 이미지 전달 Route Handler는 사용하지 않는다.
- 허용 주소는 `next.config.ts`의 `images.remotePatterns`에서 관리한다. 현재 `https://kjdc2026.com/api/images/**`를 허용한다. S3·R2 등으로 이전하면 새 이미지 도메인·경로를 추가하고 재빌드한다.
- API 호출용 `API_BASE_URL`은 기존처럼 실행 시 `.env`로 주입한다. Dockerfile과 배포 워크플로에는 빌드용 API_BASE_URL을 추가하지 않는다.
- 최적화 이미지는 `next/image` 서버 캐시를 재사용하고 브라우저는 해당 응답의 캐시 헤더를 따른다. 같은 URL의 파일만 덮어쓰면 이전 이미지가 남을 수 있으므로 이미지 교체 시 새 파일명을 사용한다.
- 디자이너 상세는 `/api/v1/designers/{designerId}` 응답의 프로필·연락처·아이콘·프로젝트를 서버에서 조회한다. 프로젝트 목록을 별도로 반복 조회하지 않는다.
- 프로젝트 카드는 `/projects/{projectId}` 상세 화면으로 연결한다. 상세 API 한 번으로 설명·태그·디자이너·파일을 조회하며 메타데이터와 본문의 요청을 중복하지 않는다.
- 데스크톱 상세는 왼쪽 미디어와 오른쪽 작품 정보를 표시한다. 미디어는 파일 우선순위 순으로 표시하며 YouTube는 `embedUrl`을 사용한다. 모바일은 작품 정보 다음에 미디어를 표시한다.
- 미디어 미등록·이미지 로드 실패·상세 조회 실패·존재하지 않는 프로젝트를 각각 안내한다.
- 프로젝트별 `boothImageUrl`이 있는 항목을 하나의 슬라이드에 표시한다. 사진이 하나면 화살표를 숨기고, 사진이 없으면 같은 프레임 비율의 준비 중 플레이스홀더를 표시한다.
- 잘못된 ID와 API의 404는 상세 페이지의 404로 처리한다. API 장애는 재시도 안내를 표시한다.

### 페이지별 준비 중 모드

운영의 `ENV_FILE` secret에 다음 값을 추가한다. 로컬에서 설정하지 않거나 `false`로 두면 모든 페이지가 열린다.

```dotenv
MAINTENANCE_MODE=true
MAINTENANCE_OPEN_PATHS=/home,/about
```

준비 중 모드에서도 `/home`, `/about`은 공개된다. 다른 페이지는 요청 URL을 유지하고 애니메이션 없이 “현재 준비 중입니다.” 화면만 표시한다. 일반 `/` 진입은 홈이 공개되어 있으면 기존처럼 애니메이션 후 홈으로 이동한다. 홈을 허용 목록에서 빼면 일반 진입도 준비 중 문구에서 멈춘다.

허용 목록은 쉼표로 구분하는 정확한 경로다. `/designers`만 추가하면 목록만 공개하며, `/designers/*`를 추가하면 상세 경로도 공개한다. 목록을 빈 값으로 두면 스플래시만 공개한다. 설정은 빌드 시 고정하지 않고 서버 실행 시 읽는다. ENV_FILE 수정 후 워크플로 재실행으로 반영한다.

정적 이미지·폰트·Next.js 리소스는 계속 제공한다. 컨테이너 헬스 체크는 페이지 공개 여부와 무관한 `/api/health`를 사용한다.

- 독립 모바일 초대장 `/welcome`은 허용 목록과 관계없이 항상 공개한다. 기존 메뉴나 페이지에서 연결하지 않으며, 초대 인트로 후 같은 경로에서 전시 소개·일정·오시는 길을 표시한다. 지도교수·졸업준비위원회 섹션과 API 요청은 포함하지 않는다.

- `.env`: ENV_FILE secret의 앱 실행 설정에 워크플로가 `REGISTRY`, `REPOSITORY`, `IMAGE_NAME`을 추가하여 업로드한다. Compose는 이 세 값을 파일에서 읽어 이미지 주소를 구성한다. 저장소와 Docker 빌드에서 제외한다.
- `NEXT_PUBLIC_*`는 아직 사용하지 않는다. 도입하면 빌드 시 주입해야 하며 Compose 실행 환경만으로 브라우저 값을 바꿀 수 없다.
- 서버 전용 변수도 정적 생성 과정에서 읽으면 빌드 시 필요하므로 API 연동 때 다시 확인한다.

## 운영 배포 절차

main 코드로 Docker 이미지를 빌드해 GHCR에 게시한다. Dockerfile 내부에서 Next.js 프로덕션 빌드가 수행된다. 이어서 ENV_FILE secret으로 환경 파일을 생성하고 운영 Compose와 함께 업로드한다. 서버에서 GHCR에 로그인한 뒤 아래 명령을 실행한다. GitHub의 concurrency 설정으로 운영 배포를 직렬화한다.

```sh
docker compose --env-file .env -f compose.prod.yml pull frontend
docker compose --env-file .env -f compose.prod.yml up -d --no-build --pull never frontend
```

자동 롤백과 설정 백업은 사용하지 않는다. 명령 오류는 GitHub Actions의 기본 실패 처리에 맡긴다. 운영 Compose의 헬스 체크는 컨테이너 상태를 표시하며, 배포 워크플로가 healthy 상태를 기다리거나 추가 HTTP 검사를 수행하지는 않는다. 단일 컨테이너를 교체하므로 무중단 배포는 아니다.

## 함께 확정할 항목

- 실제 서버 아키텍처·사양·SSH 접속 방식과 프록시 위치.
- GHCR 공개/비공개 여부, 운영 도메인과 HTTPS 검증 URL.
- 백엔드 접근 네트워크와 `API_BASE_URL`.
- 외부 액션의 버전 태그를 검증된 커밋 SHA로 고정할지 여부와 업데이트 정책.

아직 GitHub에서 실제 워크플로를 실행하거나 서버 배포를 수행하지 않았다.
