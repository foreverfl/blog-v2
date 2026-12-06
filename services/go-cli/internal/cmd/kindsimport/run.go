package kindsimport

import (
	"bufio"
	"context"
	"errors"
	"fmt"
	"io"
	"os"

	"github.com/jackc/pgx/v5/pgxpool"
)

const batchSize = 1000

// Run upserts every line of the jsonl file at args[0], or of stdin when it is "-", into collector.github_repo_kinds.
// It returns an error for a missing path, an unreachable DB, or the first line that is not JSON or has an unknown kind.
func Run(args []string) error {
	if len(args) != 1 {
		return errors.New("usage: go-cli github-kinds-import <path|->")
	}

	var input io.Reader = os.Stdin
	if args[0] != "-" {
		file, err := os.Open(args[0])
		if err != nil {
			return err
		}
		defer file.Close()
		input = file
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

	saved := 0
	pending := make([]repoKind, 0, batchSize)
	scanner := bufio.NewScanner(input)
	for lineNumber := 1; scanner.Scan(); lineNumber++ {
		if len(scanner.Bytes()) == 0 {
			continue
		}
		parsed, err := parseLine(scanner.Bytes())
		if err != nil {
			return fmt.Errorf("line %d: %w", lineNumber, err)
		}
		pending = append(pending, parsed)
		if len(pending) == batchSize {
			if err := saveKinds(ctx, pool, pending); err != nil {
				return err
			}
			saved += len(pending)
			pending = pending[:0]
		}
	}
	if err := scanner.Err(); err != nil {
		return err
	}
	if err := saveKinds(ctx, pool, pending); err != nil {
		return err
	}
	saved += len(pending)
	fmt.Fprintf(os.Stderr, "saved %d repo kinds\n", saved)
	return nil
}
