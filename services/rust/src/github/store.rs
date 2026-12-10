use chrono::NaiveDate;
use sqlx::PgPool;

use crate::types::ApiError;

use super::model::{DatedLanguageCount, DatedRepoRow, Kind, KindCount, RepoKind};

/// Lists one category's repos of a day by rank, only those whose `language` and `kind` match when given,
/// skipping `offset` rows and returning at most `limit`; the latest day when `date` is None.
#[tracing::instrument(name = "github.list_ranking", skip(pool))]
pub async fn list_ranking(
    pool: &PgPool,
    category: &str,
    date: Option<NaiveDate>,
    language: Option<&str>,
    kind: Option<&str>,
    limit: i64,
    offset: i64,
) -> Result<Vec<DatedRepoRow>, sqlx::Error> {
    sqlx::query_as::<_, DatedRepoRow>(
        r#"
        SELECT s.snapshot_date, s.rank, s.full_name, s.url, s.description,
               d.description_ko, d.description_ja, s.stars,
               s.language, s.topics, s.repo_created_at, s.stars_today,
               k.kind, COALESCE(k.languages, '{}') AS languages, y.rank AS prev_rank
        FROM collector.github_repo_snapshots s
        LEFT JOIN collector.github_repo_snapshots y
               ON y.category = s.category
              AND y.full_name = s.full_name
              AND y.snapshot_date = s.snapshot_date - 1
        LEFT JOIN collector.github_repo_kinds k ON k.full_name = s.full_name
        LEFT JOIN collector.github_repo_descriptions d ON d.full_name = s.full_name
        WHERE s.category = $1
          AND s.snapshot_date = COALESCE($2::date,
              (SELECT max(snapshot_date) FROM collector.github_repo_snapshots WHERE category = $1))
          AND ($3::text IS NULL OR s.language = $3)
          AND ($4::text IS NULL OR k.kind = $4)
        ORDER BY s.rank
        LIMIT $5
        OFFSET $6
        "#,
    )
    .bind(category)
    .bind(date)
    .bind(language)
    .bind(kind)
    .bind(limit)
    .bind(offset)
    .fetch_all(pool)
    .await
}

/// Counts the latest day's overall repos per language, most first, leaving out repos with no language;
/// empty when there are no snapshots.
#[tracing::instrument(name = "github.count_languages", skip(pool))]
pub async fn count_languages(pool: &PgPool) -> Result<Vec<DatedLanguageCount>, sqlx::Error> {
    sqlx::query_as::<_, DatedLanguageCount>(
        r#"
        SELECT snapshot_date, language AS name, count(*) AS count
        FROM collector.github_repo_snapshots
        WHERE category = 'overall'
          AND language IS NOT NULL
          AND snapshot_date =
              (SELECT max(snapshot_date) FROM collector.github_repo_snapshots WHERE category = 'overall')
        GROUP BY snapshot_date, language
        ORDER BY count(*) DESC, language
        "#,
    )
    .fetch_all(pool)
    .await
}

/// Lists every github_kinds row with how many repos are classified into it, most first then by name;
/// a kind with no repo comes with count 0.
#[tracing::instrument(name = "github.count_kinds", skip(pool))]
pub async fn count_kinds(pool: &PgPool) -> Result<Vec<KindCount>, sqlx::Error> {
    sqlx::query_as::<_, KindCount>(
        r#"
        SELECT k.name, k.description, count(r.full_name) AS count
        FROM collector.github_kinds k
        LEFT JOIN collector.github_repo_kinds r ON r.kind = k.name
        GROUP BY k.name, k.description
        ORDER BY count DESC, k.name
        "#,
    )
    .fetch_all(pool)
    .await
}

/// Adds the kind `name`, or replaces its description when it already exists; returns the saved row.
#[tracing::instrument(name = "github.upsert_kind", skip(pool))]
pub async fn upsert_kind(
    pool: &PgPool,
    name: &str,
    description: &str,
) -> Result<Kind, sqlx::Error> {
    sqlx::query_as::<_, Kind>(
        r#"
        INSERT INTO collector.github_kinds (name, description)
        VALUES ($1, $2)
        ON CONFLICT (name) DO UPDATE SET description = EXCLUDED.description
        RETURNING name, description
        "#,
    )
    .bind(name)
    .bind(description)
    .fetch_one(pool)
    .await
}

/// Sets the kind of the repo `full_name` and marks it as picked by hand; None when the repo has no
/// github_repo_kinds row, BadRequest when `kind` is not a github_kinds name.
#[tracing::instrument(name = "github.update_repo_kind", skip(pool))]
pub async fn update_repo_kind(
    pool: &PgPool,
    full_name: &str,
    kind: &str,
) -> Result<Option<RepoKind>, ApiError> {
    sqlx::query_as::<_, RepoKind>(
        r#"
        UPDATE collector.github_repo_kinds
        SET kind = $2, is_manual = true
        WHERE full_name = $1
        RETURNING full_name, kind, is_manual
        "#,
    )
    .bind(full_name)
    .bind(kind)
    .fetch_optional(pool)
    .await
    .map_err(|error| match error {
        sqlx::Error::Database(ref db_error) if db_error.is_foreign_key_violation() => {
            ApiError::BadRequest(format!("unknown kind: {kind}"))
        }
        other => ApiError::Database(other),
    })
}
