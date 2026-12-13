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
