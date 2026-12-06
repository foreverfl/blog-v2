package kindsimport

import (
	"slices"
	"testing"
)

func oneLine() string {
	return `{"full_name":"a/b","kind":"ai-llm","languages":["Go"]}`
}

func TestParseLineReadsOneRepo(t *testing.T) {
	parsed, err := parseLine([]byte(oneLine()))
	if err != nil {
		t.Fatal(err)
	}
	if parsed.FullName != "a/b" || parsed.Kind != "ai-llm" || !slices.Equal(parsed.Languages, []string{"Go"}) {
		t.Fatalf("got %+v", parsed)
	}
}

func TestParseLineRejectsUnknownKind(t *testing.T) {
	_, err := parseLine([]byte(`{"full_name":"a/b","kind":"banana","languages":["Go"]}`))
	if err == nil {
		t.Fatal("want an error for kind banana")
	}
}
