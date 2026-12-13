package specscheck

import (
	"fmt"
	"io/fs"
	"maps"
	"os"
	"path/filepath"
	"slices"
	"strings"
)

// Run prints every endpoint that has a hurl file but no line in endpoints.md, skipping the groups in pending.txt,
// and every pending group that already has a line, and fails when it finds either.
// args: <hurl dir> <endpoints.md> <pending.txt>
func Run(args []string) error {
	if len(args) != 3 {
		return fmt.Errorf("usage: specs-check <hurl dir> <endpoints.md> <pending.txt>")
	}
	hurlDir, endpointsPath, pendingPath := args[0], args[1], args[2]

	hurlPaths, err := listHurlPaths(hurlDir)
	if err != nil {
		return err
	}
	endpointsMD, err := os.ReadFile(endpointsPath)
	if err != nil {
		return err
	}
	pendingText, err := os.ReadFile(pendingPath)
	if err != nil {
		return err
	}

	pendingGroups := strings.Fields(string(pendingText))
	problems := append(
		findHurlButNotInSpec(hurlPaths, string(endpointsMD), pendingGroups),
		findPendingButInSpec(string(endpointsMD), pendingGroups)...,
	)
	for _, line := range problems {
		fmt.Println(line)
	}
	if len(problems) > 0 {
		return fmt.Errorf("specs-check found %d problems", len(problems))
	}
	return nil
}

// findPendingButInSpec returns "remove from pending.txt: <server>/<group>", in pending.txt order,
// for each pending group that already has an endpoint line in endpointsMD.
func findPendingButInSpec(endpointsMD string, pendingGroups []string) []string {
	groupsInEndpointsMD := map[string]bool{}
	for endpoint := range parseEndpointsMD(endpointsMD) {
		// "rust POST /bug-reports/{id}" → "rust", "bug-reports"
		server, methodAndPath, _ := strings.Cut(endpoint, " ")
		_, path, _ := strings.Cut(methodAndPath, " /")
		group, _, _ := strings.Cut(path, "/")
		groupsInEndpointsMD[server+"/"+group] = true
	}

	var pendingButInSpec []string
	for _, pendingGroup := range pendingGroups {
		if groupsInEndpointsMD[pendingGroup] {
			pendingButInSpec = append(pendingButInSpec, "remove from pending.txt: "+pendingGroup)
		}
	}
	return pendingButInSpec
}

// listHurlPaths returns every .hurl file under hurlDir, relative to it: "rust/likes/{classification}/{category}/{slug}/GET.hurl".
func listHurlPaths(hurlDir string) ([]string, error) {
	var hurlPaths []string
	err := filepath.WalkDir(hurlDir, func(path string, _ fs.DirEntry, err error) error {
		if err != nil || filepath.Ext(path) != ".hurl" {
			return err
		}
		relative, err := filepath.Rel(hurlDir, path)
		hurlPaths = append(hurlPaths, filepath.ToSlash(relative))
		return err
	})
	return hurlPaths, err
}

// findHurlButNotInSpec returns "missing in spec: <server> <METHOD> <path>", sorted, for each hurl file whose endpoint
// has no line in endpointsMD. A hurl file in a pending group ("rust/likes") is skipped.
func findHurlButNotInSpec(hurlPaths []string, endpointsMD string, pendingGroups []string) []string {
	specEndpoints := parseEndpointsMD(endpointsMD)
	hurlButNotInSpec := map[string]bool{}
	for _, hurlPath := range hurlPaths {
		// "rust/likes/{slug}/GET-liked.hurl" → ["rust", "likes", "{slug}", "GET-liked.hurl"]
		parts := strings.Split(hurlPath, "/")
		server, group, fileName := parts[0], parts[1], parts[len(parts)-1]
		if slices.Contains(pendingGroups, server+"/"+group) {
			continue
		}
		// "GET-liked.hurl" → "GET"
		method, _, _ := strings.Cut(strings.TrimSuffix(fileName, ".hurl"), "-")
		endpoint := fmt.Sprintf("%s %s /%s", server, method, strings.Join(parts[1:len(parts)-1], "/"))
		if !specEndpoints[endpoint] {
			hurlButNotInSpec["missing in spec: "+endpoint] = true
		}
	}
	return slices.Sorted(maps.Keys(hurlButNotInSpec))
}

// parseEndpointsMD returns "<server> <METHOD> <path>" for every endpoint line in the text of doc-source/endpoints.md.
func parseEndpointsMD(endpointsMD string) map[string]bool {
	endpoints := map[string]bool{}
	server := ""
	for line := range strings.SplitSeq(endpointsMD, "\n") {
		if name, isServerHeading := strings.CutPrefix(line, "## "); isServerHeading {
			server = name
			continue
		}
		// "POST   /bug-reports Submit a bug report" → "POST", "/bug-reports", …
		fields := strings.Fields(line)
		if len(fields) >= 2 && strings.HasPrefix(fields[1], "/") {
			endpoints[server+" "+fields[0]+" "+fields[1]] = true
		}
	}
	return endpoints
}
