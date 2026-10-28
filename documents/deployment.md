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

기본 주소는 `http://localhost:3100`이다. 로컬은 `FRONTEND_PORT`로 호스트 포트를 변경한다. 운영은 `3000:3000`으로 고정한다. 둘 다 필수 `.env` 파일과 `restart: unless-stopped`를 사용한다. 로컬·운영은 다른 Compose 프로젝트 이름을 사용한다.

## 서버 사전 준비

현재 초안은 Linux amd64, Bash, Docker Engine, Docker Compose 2.24.0 이상을 가정한다. ARM 서버라면 이미지 플랫폼과 빌드 검증을 함께 변경해야 한다.

1. 배포 계정이 배포 디렉터리와 Docker에 접근할 수 있도록 설정한다.
2. 외부에서 SSH에 접근할 수 있도록 한다. GitHub-hosted runner의 접속이 허용되어야 한다.
3. `.env.example`을 기준으로 ENV_FILE secret을 등록한다. 워크플로가 `.env`를 생성하여 서버에 업로드한다. 지금은 주석만 있어도 된다.
4. 서버에 외부 네트워크 `dc-exhibition-fe-net`을 준비한다 (`docker network create dc-exhibition-fe-net`). Compose가 `.env`의 `REGISTRY`, `REPOSITORY`, `IMAGE_NAME`으로 이미지 주소를 구성한다.
5. 패키지 읽기 권한이 있는 GHCR_USERNAME, GHCR_PAT secrets를 등록한다. 배포 스크립트가 서버에서 GHCR에 로그인한다.
6. Nginx 도메인·TLS·프록시를 구성한다. 이 초안은 Nginx를 생성하거나 외부 HTTPS 응답을 검증하지 않는다. 스트리밍 응답을 위해 프록시 버퍼링 설정도 확인한다.

Nginx 컨테이너를 `dc-exhibition-fe-net`에 연결하면 `dc-exhibition-fe:3000`으로 접근할 수 있다. 백엔드는 아직 연결하지 않았으므로 API 주소를 임의로 확정하지 않는다.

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

- `.env`: ENV_FILE secret의 앱 실행 설정에 워크플로가 `REGISTRY`, `REPOSITORY`, `IMAGE_NAME`을 추가하여 업로드한다. Compose는 이 세 값을 파일에서 읽어 이미지 주소를 구성한다. 저장소와 Docker 빌드에서 제외한다.
- `FRONTEND_PORT`: 로컬 Compose의 호스트 포트. 기본값은 3100이며 운영에는 적용하지 않는다.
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
- 현재 `/home` 기반 헬스 체크를 별도 엔드포인트로 분리할지 여부.
- 외부 액션의 버전 태그를 검증된 커밋 SHA로 고정할지 여부와 업데이트 정책.

아직 GitHub에서 실제 워크플로를 실행하거나 서버 배포를 수행하지 않았다.
