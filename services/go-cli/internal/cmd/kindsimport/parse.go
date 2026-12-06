package kindsimport

import (
	"encoding/json"
	"fmt"
	"slices"
)

// kinds matches the kind COMMENT in infra/db/migrations/V0024__create_collector_github_repo_kinds.sql.
var kinds = []string{"ai-llm", "dev-tools", "web-frontend", "backend", "infra-devops", "data-db", "mobile", "security", "learning", "other"}

type repoKind struct {
	FullName  string   `json:"full_name"`
	Kind      string   `json:"kind"`
	Languages []string `json:"languages"`
}

// parseLine returns the repo kind in one jsonl line, or an error when the line is not JSON or its kind is not one of kinds.
func parseLine(line []byte) (repoKind, error) {
	var parsed repoKind
	if err := json.Unmarshal(line, &parsed); err != nil {
		return repoKind{}, err
	}
	if !slices.Contains(kinds, parsed.Kind) {
		return repoKind{}, fmt.Errorf("%s: unknown kind %q", parsed.FullName, parsed.Kind)
	}
	if parsed.Languages == nil {
		parsed.Languages = []string{}
	}
	return parsed, nil
}
