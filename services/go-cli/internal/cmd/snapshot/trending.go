package snapshot

import (
	"fmt"
	"io"
	"net/http"
	"strconv"
	"strings"

	"github.com/PuerkitoBio/goquery"

	"blog-go-cli/internal/client/github"
)

// Tests replace these two with fakes.
var (
	fetchTrendingPage = fetchTrendingPageHTML
	fetchRepo         = github.FetchRepo
)

// fetchTrendingPageHTML returns the HTML of github.com/trending for since ("daily" or "monthly"), or an error naming the HTTP status when it is not 200.
func fetchTrendingPageHTML(since string) (string, error) {
	response, err := http.Get("https://github.com/trending?since=" + since)
	if err != nil {
		return "", err
	}
	defer response.Body.Close()

	if response.StatusCode != http.StatusOK {
		return "", fmt.Errorf("trending %s: HTTP %d", since, response.StatusCode)
	}
	html, err := io.ReadAll(response.Body)
	if err != nil {
		return "", err
	}
	return string(html), nil
}

// collectTrending returns the repos on the trending page for since in page order, each filled from GET /repos and carrying its stars today / this month.
func collectTrending(since string) ([]snapshotRow, error) {
	html, err := fetchTrendingPage(since)
	if err != nil {
		return nil, err
	}
	pageRows, err := parseTrending(html)
	if err != nil {
		return nil, err
	}

	var trendingRows []snapshotRow
	for _, pageRow := range pageRows {
		repo, err := fetchRepo(pageRow.fullName)
		if err != nil {
			return nil, err
		}
		starsToday := pageRow.starsToday
		trendingRows = append(trendingRows, snapshotRow{repo: repo, starsToday: &starsToday})
	}
	return trendingRows, nil
}

type trendingRow struct {
	rank       int
	fullName   string
	starsToday int
}

// parseTrending reads each repo row of a github.com/trending page in page order, rank 1 first.
// It returns an error when the page has no row, since that means the markup changed, or when a row's star count is not a number.
func parseTrending(html string) ([]trendingRow, error) {
	document, err := goquery.NewDocumentFromReader(strings.NewReader(html))
	if err != nil {
		return nil, err
	}

	var rows []trendingRow
	var rowErr error
	document.Find("article.Box-row").EachWithBreak(func(index int, article *goquery.Selection) bool {
		href, _ := article.Find("h2 a").Attr("href")
		// "1,234 stars today" → "1234"
		starsText := strings.Fields(article.Find("span").Last().Text())
		if len(starsText) == 0 {
			rowErr = fmt.Errorf("trending row %d: no star count", index+1)
			return false
		}
		starsToday, err := strconv.Atoi(strings.ReplaceAll(starsText[0], ",", ""))
		if err != nil {
			rowErr = fmt.Errorf("trending row %d: %w", index+1, err)
			return false
		}
		rows = append(rows, trendingRow{
			rank:       index + 1,
			fullName:   strings.TrimPrefix(href, "/"),
			starsToday: starsToday,
		})
		return true
	})
	if rowErr != nil {
		return nil, rowErr
	}
	if len(rows) == 0 {
		return nil, fmt.Errorf("trending page has no article.Box-row")
	}
	return rows, nil
}
