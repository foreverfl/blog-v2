package classify

import (
	"slices"
	"strings"
)

// kinds matches the kind COMMENT in infra/db/migrations/V0024__create_collector_github_repo_kinds.sql.
var kinds = []string{"ai-llm", "dev-tools", "web-frontend", "backend", "infra-devops", "data-db", "mobile", "security", "learning", "other"}

// parseKind returns the kind claude answered, trimmed and lowercased, or "other" when the answer is not one of kinds.
func parseKind(answer string) string {
	kind := strings.ToLower(strings.TrimSpace(answer))
	if slices.Contains(kinds, kind) {
		return kind
	}
	return "other"
}
