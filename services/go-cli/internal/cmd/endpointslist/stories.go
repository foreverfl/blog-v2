package endpointslist

import (
	"encoding/json"
	"maps"
	"slices"
	"strings"
)

const endpointTagPrefix = "endpoint:"

// storyIDsByEndpoint reads Storybook's index.json and returns, for each endpoint a story is tagged with,
// the ids of the stories in name order: {"rust GET /likes/{slug}": ["molecules-good--liked", "molecules-good--not-liked"]}.
func storyIDsByEndpoint(indexJSON []byte) (map[string][]string, error) {
	var index struct {
		Entries map[string]struct {
			Type string   `json:"type"`
			Tags []string `json:"tags"`
		} `json:"entries"`
	}
	if err := json.Unmarshal(indexJSON, &index); err != nil {
		return nil, err
	}

	storyIDs := map[string][]string{}
	// index.Entries: {"molecules-good--liked": {"type": "story", "tags": ["dev", "endpoint:rust GET /likes/{slug}"]}}
	// Walked in name order, so the same index always yields the same endpoints.md.
	for _, storyID := range slices.Sorted(maps.Keys(index.Entries)) {
		entry := index.Entries[storyID]
		if entry.Type != "story" {
			continue
		}
		for _, tag := range entry.Tags {
			endpointKey, isEndpointTag := strings.CutPrefix(tag, endpointTagPrefix)
			if !isEndpointTag {
				continue
			}
			storyIDs[endpointKey] = append(storyIDs[endpointKey], storyID)
		}
	}
	return storyIDs, nil
}
