package endpointslist

import (
	"maps"
	"strings"
	"testing"
)

func oneIndex() string {
	return strings.Join([]string{
		`{`,
		`  "entries": {`,
		`    "molecules-good--not-liked": {`,
		`      "type": "story",`,
		`      "tags": ["dev", "endpoint:rust GET /likes/{slug}"]`,
		`    }`,
		`  }`,
		`}`,
	}, "\n")
}

func TestStoryIDsByEndpointMapsATagToItsStory(t *testing.T) {
	storyIDs, err := storyIDsByEndpoint([]byte(oneIndex()))
	if err != nil {
		t.Fatal(err)
	}
	want := map[string]string{
		"rust GET /likes/{slug}": "molecules-good--not-liked",
	}
	if !maps.Equal(storyIDs, want) {
		t.Fatalf("got %v", storyIDs)
	}
}

func TestStoryIDsByEndpointKeepsTheFirstIDForASharedTag(t *testing.T) {
	index := strings.Join([]string{
		`{`,
		`  "entries": {`,
		`    "molecules-good--not-liked": {`,
		`      "type": "story",`,
		`      "tags": ["endpoint:rust GET /likes/{slug}"]`,
		`    },`,
		`    "molecules-good--liked": {`,
		`      "type": "story",`,
		`      "tags": ["endpoint:rust GET /likes/{slug}"]`,
		`    }`,
		`  }`,
		`}`,
	}, "\n")
	storyIDs, err := storyIDsByEndpoint([]byte(index))
	if err != nil {
		t.Fatal(err)
	}
	if got := storyIDs["rust GET /likes/{slug}"]; got != "molecules-good--liked" {
		t.Fatalf("got %q", got)
	}
}
