# blog-v2 — 프로젝트 지침

> 영어 원본: `CLAUDE.md`. 영어가 source of truth이며, 한쪽을 고치면 같은 턴에
> 다른 쪽도 반영합니다.

## 로컬 dev 서버

- 화면의 로컬 확인은 사용자가 이미 켜 둔 `localhost:3000` dev 서버로만 한다
  (`web/`, `astro dev --port 3000`). 어느 포트에도 dev 서버를 추가로 띄우지 않는다.
  먼저 `lsof -iTCP:3000 -sTCP:LISTEN`으로 본다.
- 그 서버로 볼 수 없는 상태(비로그인, 다른 env 값)가 있어도 서버를 하나 더 띄워서
  보지 않는다. "로컬에선 못 본다"고 말하고 확인은 사용자에게 맡긴다.

## API 엔드포인트

- `services/rust` · `services/go` · `services/auth`의 라우트를 더하거나 바꾸거나 지우면, 같은 커밋에서 `hurl/<서버>/<경로>/<메서드>.hurl`과 `doc-source/typespec/<서버>/<묶음>.tsp`를 고친다. 새 `.tsp` 파일은 `doc-source/typespec/main.tsp`에서 import도 한다.
- 그 뒤 `make specs`를 돌려 다시 만들어진 `doc-source/endpoints.md`를 같이 커밋한다.
- 이유: `make specs-check`는 hurl 파일이 있는 엔드포인트만 본다. hurl 없이 라우트만 더하면 어느 검사에도 안 걸리고, 문서와 프론트의 타입에서 빠진다.
