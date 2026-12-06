package classify

import (
	"slices"
	"testing"
)

func TestTopLanguagesKeepsThreeLargest(t *testing.T) {
	languages := topLanguages(map[string]int{
		"TypeScript": 3,
		"Rust":       2,
		"Shell":      1,
		"Go":         0,
	})
	want := []string{"TypeScript", "Rust", "Shell"}
	if !slices.Equal(languages, want) {
		t.Errorf("topLanguages = %v, want %v", languages, want)
	}
}

func TestTopLanguagesOfEmptyMapIsEmpty(t *testing.T) {
	if languages := topLanguages(map[string]int{}); len(languages) != 0 {
		t.Errorf("topLanguages(empty) = %v, want []", languages)
	}
}
