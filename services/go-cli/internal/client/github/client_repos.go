package github

import (
	"encoding/base64"
	"encoding/json"
	"fmt"
	"net/http"
)

const readmeLimit = 3000

// FetchReadme returns the first 3000 characters of the README of the repo fullName ("owner/name"), an empty string when the repo has none, or an error naming the HTTP status for any other failure.
func FetchReadme(fullName string) (string, error) {
	response, err := get("https://api.github.com/repos/" + fullName + "/readme")
	if err != nil {
		return "", err
	}
	defer response.Body.Close()

	if response.StatusCode == http.StatusNotFound {
		return "", nil
	}
	if response.StatusCode != http.StatusOK {
		return "", fmt.Errorf("readme %s: HTTP %d", fullName, response.StatusCode)
	}

	var body struct {
		Content string `json:"content"`
	}
	if err := json.NewDecoder(response.Body).Decode(&body); err != nil {
		return "", err
	}
	readme, err := base64.StdEncoding.DecodeString(body.Content)
	if err != nil {
		return "", fmt.Errorf("readme %s: %w", fullName, err)
	}

	readmeRunes := []rune(string(readme))
	if len(readmeRunes) > readmeLimit {
		readmeRunes = readmeRunes[:readmeLimit]
	}
	return string(readmeRunes), nil
}

// FetchLanguages returns the bytes of code per language in the repo fullName ("owner/name"), such as {"TypeScript": 123456, "Rust": 2345}.
// It fails with an error naming the HTTP status when GitHub does not answer 200.
func FetchLanguages(fullName string) (map[string]int, error) {
	response, err := get("https://api.github.com/repos/" + fullName + "/languages")
	if err != nil {
		return nil, err
	}
	defer response.Body.Close()

	if response.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("languages %s: HTTP %d", fullName, response.StatusCode)
	}

	var bytesByLanguage map[string]int
	if err := json.NewDecoder(response.Body).Decode(&bytesByLanguage); err != nil {
		return nil, err
	}
	return bytesByLanguage, nil
}
