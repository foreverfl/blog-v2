package github

import (
	"encoding/json"
	"fmt"
	"net/http"
)

// FetchRepo returns the repo fullName ("owner/name") with its description, stars, topics and creation date, or an error naming the HTTP status when GitHub does not answer 200.
func FetchRepo(fullName string) (Repo, error) {
	response, err := get("https://api.github.com/repos/" + fullName)
	if err != nil {
		return Repo{}, err
	}
	defer response.Body.Close()

	if response.StatusCode != http.StatusOK {
		return Repo{}, fmt.Errorf("repo %s: HTTP %d", fullName, response.StatusCode)
	}

	var repo Repo
	if err := json.NewDecoder(response.Body).Decode(&repo); err != nil {
		return Repo{}, err
	}
	return repo, nil
}
