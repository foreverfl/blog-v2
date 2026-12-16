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
		"POST   /bug-reports Submit a bug report <https://mogumogu.dev/api-docs#tag/bug-reports/POST/bug-reports>",
		"",
		"### likes",
		"",
		"DELETE /likes       Unlike a post <https://mogumogu.dev/api-docs#tag/likes/DELETE/likes>",
		"POST   /likes       Like a post <https://mogumogu.dev/api-docs#tag/likes/POST/likes>",
	}
	if lines := renderEndpoints(endpoints, "https://mogumogu.dev/api-docs", "", nil); !slices.Equal(lines, want) {
		t.Fatalf("got %q", lines)
	}
}

func TestRenderEndpointsListsTheStoriesUnderTheirEndpoint(t *testing.T) {
	endpoints, _ := listEndpoints("rust", []byte(oneSpec()))
	storyIDs := map[string][]string{
		"rust POST /likes": {"molecules-good--liked", "molecules-good--not-liked"},
	}
	lines := renderEndpoints(endpoints, "https://mogumogu.dev/api-docs", "https://mogumogu.dev/storybook", storyIDs)
	want := []string{
		"POST   /likes       Like a post <https://mogumogu.dev/api-docs#tag/likes/POST/likes>",
		"  - <https://mogumogu.dev/storybook/?path=/story/molecules-good--liked>",
		"  - <https://mogumogu.dev/storybook/?path=/story/molecules-good--not-liked>",
	}
	if got := lines[len(lines)-3:]; !slices.Equal(got, want) {
		t.Fatalf("got %q", got)
	}
}

func TestRenderEndpointsSeparatesTheSamePathOnTwoServers(t *testing.T) {
	healthSpec := strings.Join([]string{
		`{`,
		`  "paths": {`,
		`    "/health": {`,
		`      "get": {"summary": "Check health", "tags": ["health"]}`,
		`    }`,
		`  }`,
		`}`,
	}, "\n")
	rustEndpoints, _ := listEndpoints("rust", []byte(healthSpec))
	goEndpoints, _ := listEndpoints("go", []byte(healthSpec))
	want := []string{
		"",
		"## go",
		"",
		"### health",
		"",
		"GET /health Check health <https://mogumogu.dev/api-docs#tag/health/GET/health>",
		"",
		"---",
		"",
		"## rust",
		"",
		"### health",
		"",
		"GET /health Check health <https://mogumogu.dev/api-docs#tag/health/GET/health>",
	}
	if lines := renderEndpoints(append(rustEndpoints, goEndpoints...), "https://mogumogu.dev/api-docs", "", nil); !slices.Equal(lines, want) {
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
