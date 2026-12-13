package specscheck

import (
	"slices"
	"strings"
	"testing"
)

func oneEndpointsMD() string {
	return strings.Join([]string{
		"## rust",
		"",
		"### bug-reports",
		"",
		"POST /bug-reports Submit a bug report",
	}, "\n")
}

func twoHurlPaths() []string {
	return []string{
		"rust/bug-reports/POST.hurl",
		"rust/likes/{slug}/GET-liked.hurl",
	}
}

func TestFindHurlButNotInSpecPrintsTheHurlFileNotInTheList(t *testing.T) {
	hurlButNotInSpec := findHurlButNotInSpec(twoHurlPaths(), oneEndpointsMD(), nil)
	want := []string{"missing in spec: rust GET /likes/{slug}"}
	if !slices.Equal(hurlButNotInSpec, want) {
		t.Fatalf("got %q", hurlButNotInSpec)
	}
}

func TestFindPendingButInSpecPrintsAGroupAlreadyInTheSpec(t *testing.T) {
	pendingButInSpec := findPendingButInSpec(oneEndpointsMD(), []string{"rust/bug-reports", "rust/likes"})
	want := []string{"remove from pending.txt: rust/bug-reports"}
	if !slices.Equal(pendingButInSpec, want) {
		t.Fatalf("got %q", pendingButInSpec)
	}
}

func TestFindHurlButNotInSpecSkipsAPendingGroup(t *testing.T) {
	hurlButNotInSpec := findHurlButNotInSpec(twoHurlPaths(), oneEndpointsMD(), []string{"rust/likes"})
	if len(hurlButNotInSpec) != 0 {
		t.Fatalf("got %q", hurlButNotInSpec)
	}
}
