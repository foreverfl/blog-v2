-- V28: Add is_manual to github_repo_kinds — true once the site owner picked the kind by hand
ALTER TABLE collector.github_repo_kinds
    ADD COLUMN IF NOT EXISTS is_manual boolean NOT NULL DEFAULT false;

COMMENT ON COLUMN collector.github_repo_kinds.is_manual IS 'true = set through PUT /github/repos/{owner}/{repo}/kind, and github-kinds-import leaves the row alone | false = picked by the classifier';
