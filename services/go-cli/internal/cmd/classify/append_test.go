package classify

import (
	"os"
	"path/filepath"
	"testing"

	"blog-go-cli/internal/client/github"
)

func TestClassifyAndAppendWritesOneLine(t *testing.T) {
	askClaude = func(prompt string) (string, error) { return "ai-llm", nil }
	fetchReadme = func(fullName string) (string, error) { return "", nil }
	fetchLanguages = func(fullName string) (map[string]int, error) { return map[string]int{"Go": 1}, nil }
	kindsPath := filepath.Join(t.TempDir(), "kinds.jsonl")

	if err := classifyAndAppend(github.Repo{FullName: "a/b"}, kindsPath); err != nil {
		t.Fatal(err)
	}

	kindsFile, err := os.ReadFile(kindsPath)
	if err != nil {
		t.Fatal(err)
	}
	want := `{"full_name":"a/b","kind":"ai-llm","languages":["Go"]}` + "\n"
	if string(kindsFile) != want {
		t.Errorf("kinds file = %q, want %q", kindsFile, want)
	}
}
