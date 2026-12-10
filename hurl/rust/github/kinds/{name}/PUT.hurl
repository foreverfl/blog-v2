# Add the kind 'game' (secret or admin JWT); upsert, so running it twice is fine
PUT {{rustUrl}}/github/kinds/game
Authorization: Bearer {{apiSecret}}
Content-Type: application/json
{
  "description": "game engines, games, emulators"
}
HTTP 200
[Asserts]
jsonpath "$.name" == "game"
jsonpath "$.description" == "game engines, games, emulators"

# The new kind shows up in the list
GET {{rustUrl}}/github/kinds
HTTP 200
[Asserts]
jsonpath "$.kinds[?(@.name == 'game')].description" nth 0 == "game engines, games, emulators"

# A second PUT only replaces the description
PUT {{rustUrl}}/github/kinds/game
Authorization: Bearer {{apiSecret}}
Content-Type: application/json
{
  "description": "game engines and emulators"
}
HTTP 200
[Asserts]
jsonpath "$.description" == "game engines and emulators"

# Uppercase in the name is rejected
PUT {{rustUrl}}/github/kinds/Game
Authorization: Bearer {{apiSecret}}
Content-Type: application/json
{
  "description": "game engines"
}
HTTP 400
[Asserts]
jsonpath "$.error" exists

# A blank description is rejected
PUT {{rustUrl}}/github/kinds/game
Authorization: Bearer {{apiSecret}}
Content-Type: application/json
{
  "description": "   "
}
HTTP 400

# Without the secret
PUT {{rustUrl}}/github/kinds/game
Content-Type: application/json
{
  "description": "game engines"
}
HTTP 401
