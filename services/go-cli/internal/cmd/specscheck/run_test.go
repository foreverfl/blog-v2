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

func TestFindMissingInSpecPrintsTheHurlFileNotInTheList(t *testing.T) {
	missing := findMissingInSpec(twoHurlPaths(), oneEndpointsMD(), nil)
	want := []string{"missing in spec: rust GET /likes/{slug}"}
	if !slices.Equal(missing, want) {
		t.Fatalf("got %q", missing)
	}
}

func TestFindMissingInSpecSkipsAPendingGroup(t *testing.T) {
	missing := findMissingInSpec(twoHurlPaths(), oneEndpointsMD(), []string{"rust/likes"})
	if len(missing) != 0 {
		t.Fatalf("got %q", missing)
	}
}
