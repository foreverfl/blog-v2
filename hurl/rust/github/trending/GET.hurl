# The latest day's GitHub daily trending repos (public, no auth), by rank
GET {{rustUrl}}/github/trending
HTTP 200
[Asserts]
jsonpath "$.date" exists
jsonpath "$.repos" count == 25
jsonpath "$.repos[0].rank" == 1

# The monthly trending list of the latest day
GET {{rustUrl}}/github/trending?since=monthly
HTTP 200
[Asserts]
jsonpath "$.repos[0].rank" == 1

# Only daily and monthly exist
GET {{rustUrl}}/github/trending?since=weekly
HTTP 400
[Asserts]
jsonpath "$.error" exists
