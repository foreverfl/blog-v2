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
		`      "post": {"summary": "Like a post"},`,
		`      "delete": {"summary": "Unlike a post"}`,
		`    },`,
		`    "/bug-reports": {`,
		`      "post": {"summary": "Submit a bug report"}`,
		`    }`,
		`  }`,
		`}`,
	}, "\n")
}

func TestListEndpointsSortsByPathThenMethod(t *testing.T) {
	lines, err := listEndpoints([]byte(oneSpec()))
	if err != nil {
		t.Fatal(err)
	}
	want := []string{
		"POST /bug-reports Submit a bug report",
		"DELETE /likes Unlike a post",
		"POST /likes Like a post",
	}
	if !slices.Equal(lines, want) {
		t.Fatalf("got %q", lines)
	}
}
