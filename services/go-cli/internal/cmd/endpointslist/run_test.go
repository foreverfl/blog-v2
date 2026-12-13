package endpointslist

import (
	"slices"
	"strings"
	"testing"
)

func oneSpec() string {
	return strings.Join([]string{
		`{`,
		`  "paths": {`,
		`    "/likes": {`,
		`      "post": {"summary": "Like a post", "tags": ["likes"]},`,
		`      "delete": {"summary": "Unlike a post", "tags": ["likes"]}`,
		`    },`,
		`    "/bug-reports": {`,
		`      "post": {"summary": "Submit a bug report", "tags": ["bug-reports"]}`,
		`    }`,
		`  }`,
		`}`,
	}, "\n")
}

func TestRenderEndpointsGroupsByTagAndPadsColumns(t *testing.T) {
	endpoints, err := listEndpoints("rust", []byte(oneSpec()))
	if err != nil {
		t.Fatal(err)
	}
	want := []string{
		"",
		"## rust",
		"",
		"### bug-reports",
		"",
		"POST   /bug-reports Submit a bug report",
		"",
		"### likes",
		"",
		"DELETE /likes       Unlike a post",
		"POST   /likes       Like a post",
	}
	if lines := renderEndpoints(endpoints); !slices.Equal(lines, want) {
		t.Fatalf("got %q", lines)
	}
}

func TestRenderEndpointsSeparatesTheSamePathOnTwoServers(t *testing.T) {
	healthSpec := `{"paths": {"/health": {"get": {"summary": "Check health", "tags": ["health"]}}}}`
	rustEndpoints, _ := listEndpoints("rust", []byte(healthSpec))
	goEndpoints, _ := listEndpoints("go", []byte(healthSpec))
	want := []string{
		"",
		"## go",
		"",
		"### health",
		"",
		"GET /health Check health",
		"",
		"## rust",
		"",
		"### health",
		"",
		"GET /health Check health",
	}
	if lines := renderEndpoints(append(rustEndpoints, goEndpoints...)); !slices.Equal(lines, want) {
		t.Fatalf("got %q", lines)
	}
}

func TestListEndpointsRejectsAMissingSummary(t *testing.T) {
	spec := strings.Replace(oneSpec(), `"summary": "Submit a bug report", `, "", 1)
	_, err := listEndpoints("rust", []byte(spec))
	if err == nil || err.Error() != "rust POST /bug-reports has no @summary" {
		t.Fatalf("got %v", err)
	}
}
