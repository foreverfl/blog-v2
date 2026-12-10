package kindsimport

import (
	"context"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

const upsertKindSQL = `
INSERT INTO collector.github_repo_kinds (full_name, kind, languages)
VALUES ($1, $2, $3)
ON CONFLICT (full_name) DO UPDATE SET
  kind = EXCLUDED.kind,
  languages = EXCLUDED.languages
WHERE NOT collector.github_repo_kinds.is_manual`

// saveKinds upserts repoKinds by full_name, leaving rows marked is_manual untouched,
// or returns the first failed row's error.
func saveKinds(ctx context.Context, pool *pgxpool.Pool, repoKinds []repoKind) error {
	batch := &pgx.Batch{}
	for _, unitKind := range repoKinds {
		batch.Queue(upsertKindSQL, unitKind.FullName, unitKind.Kind, unitKind.Languages)
	}
	return pool.SendBatch(ctx, batch).Close()
}
