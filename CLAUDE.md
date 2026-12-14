# blog-v2 — project instructions

> Korean mirror: `CLAUDE-ko.md`. English is the source of truth; when you edit
> one, mirror the change in the other in the same turn.

## Local dev server

- Check the web locally only on the dev server the user already runs at
  `localhost:3000` (`web/`, `astro dev --port 3000`). Never start another dev
  server on any port; look first with `lsof -iTCP:3000 -sTCP:LISTEN`.
- When that server cannot show a state (logged out, a different env value), do
  not start a second one to get it. Say "cannot be seen locally" and leave the
  check to the user.

## API endpoints

- When a route in `services/rust`, `services/go` or `services/auth` is added, changed or removed, the same commit edits `hurl/<server>/<path>/<METHOD>.hurl` and `doc-source/typespec/<server>/<group>.tsp`. A new `.tsp` file is also imported in `doc-source/typespec/main.tsp`.
- Then run `make specs` and commit the regenerated `doc-source/endpoints.md` with it.
- Why: `make specs-check` only looks at endpoints that have a hurl file, so a route added without one passes every check and is missing from the docs and the front's types.
