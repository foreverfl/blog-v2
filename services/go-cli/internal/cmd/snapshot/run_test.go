package snapshot

import (
	"testing"

	"blog-go-cli/internal/client/github"
)

func TestCollectAndSaveUnitsSavesTrendingRowWithStarsToday(t *testing.T) {
	fetchTrendingPage = func(since string) (string, error) { return oneTrendingPage(), nil }
	fetchRepo = func(fullName string) (github.Repo, error) { return github.Repo{FullName: fullName}, nil }
	defer func() {
		fetchTrendingPage = fetchTrendingPageHTML
		fetchRepo = github.FetchRepo
	}()

	var savedCategory string
	var savedRows []snapshotRow
	trendingDaily := unit{key: "trending-daily", since: "daily"}
	err := collectAndSaveUnits([]unit{trendingDaily}, func(category string, unitRows []snapshotRow) error {
		savedCategory = category
		savedRows = unitRows
		return nil
	})
	if err != nil {
		t.Fatal(err)
	}

	if savedCategory != "trending-daily" {
		t.Fatalf("category = %q, want trending-daily", savedCategory)
	}
	if len(savedRows) != 1 || *savedRows[0].starsToday != 1234 {
		t.Fatalf("saved rows = %+v, want one row with stars_today 1234", savedRows)
	}
}
