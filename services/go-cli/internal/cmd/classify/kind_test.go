package classify

import "testing"

func TestParseKind(t *testing.T) {
	for answer, wantKind := range map[string]string{
		"ai-llm":    "ai-llm",
		" AI-LLM\n": "ai-llm",
		"banana":    "other",
	} {
		if kind := parseKind(answer); kind != wantKind {
			t.Errorf("parseKind(%q) = %q, want %q", answer, kind, wantKind)
		}
	}
}
