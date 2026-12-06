package snapshot

import (
	"reflect"
	"strings"
	"testing"
)

func oneTrendingPage() string {
	return strings.Join([]string{
		`<article class="Box-row">`,
		`  <h2 class="h3 lh-condensed"><a href="/a/b">a / b</a></h2>`,
		`  <div><span>Go</span>`,
		`  <span class="d-inline-block float-sm-right">1,234 stars today</span></div>`,
		`</article>`,
	}, "\n")
}

func TestParseTrendingReadsOneRow(t *testing.T) {
	rows, err := parseTrending(oneTrendingPage())
	if err != nil {
		t.Fatal(err)
	}
	want := []trendingRow{{rank: 1, fullName: "a/b", starsToday: 1234}}
	if !reflect.DeepEqual(rows, want) {
		t.Fatalf("got %+v, want %+v", rows, want)
	}
}

func TestParseTrendingFailsOnNoRow(t *testing.T) {
	_, err := parseTrending("<html></html>")
	if err == nil {
		t.Fatal("want an error for a page with no row")
	}
}
