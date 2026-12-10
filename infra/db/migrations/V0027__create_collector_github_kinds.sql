-- V27: Create github_kinds — the kinds a repo can be classified into, editable through PUT /github/kinds/{name}
CREATE TABLE IF NOT EXISTS collector.github_kinds (
    name        text        PRIMARY KEY CHECK (name ~ '^[a-z0-9-]+$'),
    description text        NOT NULL CHECK (btrim(description) <> ''),
    created_at  timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE  collector.github_kinds IS 'one row per kind; the classify prompt lists every row as "- name: description"';
COMMENT ON COLUMN collector.github_kinds.description IS 'what belongs in this kind, in English; shown to the model as it is';

INSERT INTO collector.github_kinds (name, description) VALUES
    ('ai-llm',       'AI models, LLM apps, agents, machine learning'),
    ('dev-tools',    'editors, CLIs, build tools, linters, developer utilities'),
    ('web-frontend', 'UI frameworks, CSS, browser libraries'),
    ('backend',      'web servers, API frameworks, runtimes, languages'),
    ('infra-devops', 'containers, orchestration, CI/CD, monitoring, cloud'),
    ('data-db',      'databases, data processing, analytics'),
    ('mobile',       'iOS, Android, cross-platform apps'),
    ('security',     'security tools, cryptography, pentesting'),
    ('learning',     'tutorials, awesome lists, books, interview prep'),
    ('other',        'anything else')
ON CONFLICT (name) DO NOTHING;

ALTER TABLE collector.github_repo_kinds
    ADD CONSTRAINT github_repo_kinds_kind_fkey FOREIGN KEY (kind) REFERENCES collector.github_kinds (name) ON UPDATE CASCADE;

COMMENT ON COLUMN collector.github_repo_kinds.kind IS 'a name in collector.github_kinds';
