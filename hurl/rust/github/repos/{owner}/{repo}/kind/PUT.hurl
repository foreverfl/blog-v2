# Change kubernetes/kubernetes's kind by hand (secret or admin JWT); needs its github_repo_kinds row
PUT {{rustUrl}}/github/repos/kubernetes/kubernetes/kind
Authorization: Bearer {{apiSecret}}
Content-Type: application/json
{
  "kind": "infra-devops"
}
HTTP 200
[Asserts]
jsonpath "$.full_name" == "kubernetes/kubernetes"
jsonpath "$.kind" == "infra-devops"
jsonpath "$.is_manual" == true

# A kind not in github_kinds is rejected
PUT {{rustUrl}}/github/repos/kubernetes/kubernetes/kind
Authorization: Bearer {{apiSecret}}
Content-Type: application/json
{
  "kind": "banana"
}
HTTP 400
[Asserts]
jsonpath "$.error" exists

# A repo with no kind row
PUT {{rustUrl}}/github/repos/nobody-owns/no-such-repo/kind
Authorization: Bearer {{apiSecret}}
Content-Type: application/json
{
  "kind": "infra-devops"
}
HTTP 404

# Without the secret
PUT {{rustUrl}}/github/repos/kubernetes/kubernetes/kind
Content-Type: application/json
{
  "kind": "infra-devops"
}
HTTP 401
