package classify

import "sort"

const topLanguageCount = 3

// topLanguages returns up to three language names from bytesByLanguage, most bytes first, ties broken by name.
func topLanguages(bytesByLanguage map[string]int) []string {
	languages := make([]string, 0, len(bytesByLanguage))
	for language := range bytesByLanguage {
		languages = append(languages, language)
	}
	sort.Slice(languages, func(i, j int) bool {
		if bytesByLanguage[languages[i]] != bytesByLanguage[languages[j]] {
			return bytesByLanguage[languages[i]] > bytesByLanguage[languages[j]]
		}
		return languages[i] < languages[j]
	})
	if len(languages) > topLanguageCount {
		languages = languages[:topLanguageCount]
	}
	return languages
}
