package classify

import (
	"bufio"
	"bytes"
	_ "embed"
	"encoding/json"
	"errors"
	"fmt"
	"io/fs"
	"os"
	"os/exec"
	"strconv"
	"strings"

	"blog-go-cli/internal/client/github"
)

const kindsPath = "../../data/github_repo_kinds.jsonl"

//go:embed prompts/classify.md
var classifyPrompt string

// askClaude, fetchReadme and fetchLanguages are variables so a test can swap them for fakes.
var (
	askClaude      = runClaude
	fetchReadme    = github.FetchReadme
	fetchLanguages = github.FetchLanguages
)

// Run classifies up to args[0] repos from the overall ranking, most stars first, that the kinds file does not list yet, and appends one line per repo to it.
// It returns an error for a missing or non-numeric count, an unreadable file or a failed search; a repo that fails is logged and skipped.
func Run(args []string) error {
	if len(args) != 1 {
		return errors.New("usage: go-cli github-classify <n>")
	}
	limit, err := strconv.Atoi(args[0])
	if err != nil {
		return err
	}

	classifiedNames, err := loadClassifiedNames(kindsPath)
	if err != nil {
		return err
	}
	overallRepos, err := github.CollectTopRepos("")
	if err != nil {
		return err
	}

	tried := 0
	for _, overallRepo := range overallRepos {
		if tried == limit {
			break
		}
		if classifiedNames[overallRepo.FullName] {
			continue
		}
		tried++
		if err := classifyAndAppend(overallRepo, kindsPath); err != nil {
			fmt.Fprintf(os.Stderr, "skip %s: %v\n", overallRepo.FullName, err)
			continue
		}
		fmt.Fprintf(os.Stderr, "classified %d/%d %s\n", tried, limit, overallRepo.FullName)
	}
	return nil
}

// classifyAndAppend asks claude for the kind of repo, picks its top languages and appends one jsonl line for it to the file at path.
func classifyAndAppend(repo github.Repo, path string) error {
	readme, err := fetchReadme(repo.FullName)
	if err != nil {
		return err
	}
	answer, err := askClaude(buildPrompt(repo, readme))
	if err != nil {
		return err
	}
	bytesByLanguage, err := fetchLanguages(repo.FullName)
	if err != nil {
		return err
	}

	line, err := json.Marshal(struct {
		FullName  string   `json:"full_name"`
		Kind      string   `json:"kind"`
		Languages []string `json:"languages"`
	}{repo.FullName, parseKind(answer), topLanguages(bytesByLanguage)})
	if err != nil {
		return err
	}

	file, err := os.OpenFile(path, os.O_APPEND|os.O_CREATE|os.O_WRONLY, 0o644)
	if err != nil {
		return err
	}
	if _, err := file.Write(append(line, '\n')); err != nil {
		file.Close()
		return err
	}
	return file.Close()
}

// buildPrompt returns the classify prompt followed by the repo's README, or by its description and topics when it has no README.
func buildPrompt(repo github.Repo, readme string) string {
	repoText := readme
	if readme == "" {
		repoText = "Description: " + repo.Description + "\nTopics: " + strings.Join(repo.Topics, ", ")
	}
	return classifyPrompt + "\nName: " + repo.FullName + "\n\n" + repoText
}

// runClaude returns the result text of a tool-less haiku run of claude on prompt, or an error when claude fails or reports one.
func runClaude(prompt string) (string, error) {
	command := exec.Command("claude", "-p", "--model", "haiku", "--output-format", "json", "--no-session-persistence", "--tools", "")
	command.Stdin = strings.NewReader(prompt)
	var stderr bytes.Buffer
	command.Stderr = &stderr
	stdout, err := command.Output()
	if err != nil {
		return "", fmt.Errorf("claude: %w: %s", err, strings.TrimSpace(stderr.String()))
	}

	var output struct {
		Result  string `json:"result"`
		IsError bool   `json:"is_error"`
	}
	if err := json.Unmarshal(stdout, &output); err != nil {
		return "", fmt.Errorf("claude output: %w", err)
	}
	if output.IsError {
		return "", fmt.Errorf("claude: %s", output.Result)
	}
	return output.Result, nil
}

// loadClassifiedNames returns the set of full_name values in the jsonl file at path, an empty set when the file does not exist, or an error for a line that is not JSON.
func loadClassifiedNames(path string) (map[string]bool, error) {
	classifiedNames := map[string]bool{}
	file, err := os.Open(path)
	if errors.Is(err, fs.ErrNotExist) {
		return classifiedNames, nil
	}
	if err != nil {
		return nil, err
	}
	defer file.Close()

	scanner := bufio.NewScanner(file)
	for scanner.Scan() {
		var line struct {
			FullName string `json:"full_name"`
		}
		if err := json.Unmarshal(scanner.Bytes(), &line); err != nil {
			return nil, fmt.Errorf("%s: %w", path, err)
		}
		classifiedNames[line.FullName] = true
	}
	return classifiedNames, scanner.Err()
}
