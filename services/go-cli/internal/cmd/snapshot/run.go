package snapshot

import (
	"context"
	"fmt"
	"os"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"

	"blog-go-cli/internal/client/github"
)

type unit struct {
	key string
	// added to the stars range of the search; empty means every repo
	filter string
	// "daily" or "monthly" makes the unit a github.com/trending page instead of a search
	since string
}

var units = []unit{
	{key: "overall", filter: ""},
	{key: "trending-daily", since: "daily"},
	{key: "trending-monthly", since: "monthly"},
}

var jst = time.FixedZone("JST", 9*60*60)

// Run collects every unit, or only the one whose key is args[0], and saves each as today's snapshot; it returns an error for an unknown key, an unreachable DB or a failed request.
func Run(args []string) error {
	selectedUnits := units
	if len(args) > 0 {
		selectedUnits = nil
		for _, candidate := range units {
			if candidate.key == args[0] {
				selectedUnits = append(selectedUnits, candidate)
			}
		}
		if len(selectedUnits) == 0 {
			return fmt.Errorf("unknown unit %q", args[0])
		}
	}

	ctx := context.Background()
	pool, err := pgxpool.New(ctx, os.Getenv("DATABASE_URL"))
	if err != nil {
		return err
	}
	defer pool.Close()
	if err := pool.Ping(ctx); err != nil {
		return err
	}

	snapshotDate := time.Now().In(jst).Format(time.DateOnly)
	return collectAndSaveUnits(selectedUnits, func(category string, unitRows []snapshotRow) error {
		if err := saveSnapshot(ctx, pool, snapshotDate, category, unitRows); err != nil {
			return err
		}
		fmt.Printf("%s %s: saved %d repos\n", snapshotDate, category, len(unitRows))
		return nil
	})
}

// collectAndSaveUnits collects each unit in order and hands its rows to save, stopping at the first error so earlier units stay saved.
func collectAndSaveUnits(selectedUnits []unit, save func(category string, unitRows []snapshotRow) error) error {
	for _, selected := range selectedUnits {
		unitRows, err := collectUnit(selected)
		if err != nil {
			return fmt.Errorf("%s: %w", selected.key, err)
		}
		if err := save(selected.key, unitRows); err != nil {
			return err
		}
	}
	return nil
}

// collectUnit returns the rows of one unit: the trending page when since is set, the stars search otherwise.
func collectUnit(selected unit) ([]snapshotRow, error) {
	if selected.since != "" {
		return collectTrending(selected.since)
	}
	unitRepos, err := github.CollectTopRepos(selected.filter)
	if err != nil {
		return nil, err
	}
	unitRows := make([]snapshotRow, 0, len(unitRepos))
	for _, unitRepo := range unitRepos {
		unitRows = append(unitRows, snapshotRow{repo: unitRepo})
	}
	return unitRows, nil
}
