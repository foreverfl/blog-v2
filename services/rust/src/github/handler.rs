use axum::extract::{Path, Query, State};
use axum::http::HeaderMap;
use axum::routing::{get, put};
use axum::{Json, Router};
use chrono::NaiveDate;

use crate::auth;
use crate::config::AppState;
use crate::types::ApiError;

use super::model::{
    Kind, KindsResponse, LanguagesResponse, ListRankingQuery, RankingResponse, RepoKind,
    SaveKindBody, SaveRepoKindBody,
};
use super::store;

const DEFAULT_LIMIT: i64 = 100;
const MAX_LIMIT: i64 = 1000;

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/overall", get(list_overall))
        .route("/trending", get(list_trending))
        .route("/languages", get(list_languages))
        .route("/kinds", get(list_kinds))
        .route("/kinds/{name}", put(save_kind))
        .route("/repos/{owner}/{repo}/kind", put(save_repo_kind))
}

// PUT /github/repos/{owner}/{repo}/kind
//
// Request: Authorization: Bearer <API_SECRET or admin JWT>, body { kind }.
// Response: 200 { full_name, kind, is_manual: true } after replacing the repo's kind by hand.
// 400 when kind is not in github_kinds; 401 without a valid token; 404 when the repo has no kind row.
async fn save_repo_kind(
    State(state): State<AppState>,
    headers: HeaderMap,
    Path((owner, repo)): Path<(String, String)>,
    Json(body): Json<SaveRepoKindBody>,
) -> Result<Json<RepoKind>, ApiError> {
    auth::verify_secret_or_admin(&state.config, &headers)?;
    let full_name = join_full_name(&owner, &repo);
    let repo_kind = store::update_repo_kind(&state.db, &full_name, &body.kind)
        .await?
        .ok_or(ApiError::NotFound)?;
    Ok(Json(repo_kind))
}

/// Joins the path's owner and repo into a github full_name: ("kubernetes", "kubernetes") → "kubernetes/kubernetes".
fn join_full_name(owner: &str, repo: &str) -> String {
    format!("{owner}/{repo}")
}

// PUT /github/kinds/{name}
//
// Request: Authorization: Bearer <API_SECRET or admin JWT>, body { description }.
// Response: 200 { name, description } after adding the kind, or replacing the description of an existing one.
// 400 when name is not lowercase letters, digits and '-', or description is blank; 401 without a valid token.
async fn save_kind(
    State(state): State<AppState>,
    headers: HeaderMap,
    Path(name): Path<String>,
    Json(body): Json<SaveKindBody>,
) -> Result<Json<Kind>, ApiError> {
    auth::verify_secret_or_admin(&state.config, &headers)?;
    check_kind_name(&name)?;
    let description = body.description.trim();
    if description.is_empty() {
        return Err(ApiError::BadRequest("description must not be blank".into()));
    }
    let kind = store::upsert_kind(&state.db, &name, description).await?;
    Ok(Json(kind))
}

/// Accepts a kind name made only of lowercase ASCII letters, digits and '-' ("data-db");
/// BadRequest on an empty name or any other character ("Game", "data db").
fn check_kind_name(name: &str) -> Result<(), ApiError> {
    let is_allowed_char = |character: char| {
        character.is_ascii_lowercase() || character.is_ascii_digit() || character == '-'
    };
    if name.is_empty() || !name.chars().all(is_allowed_char) {
        return Err(ApiError::BadRequest(format!(
            "kind name must be lowercase letters, digits and '-': {name}"
        )));
    }
    Ok(())
}

// GET /github/kinds
//
// Response: 200 { kinds: [{ name, description, count }] } for every github_kinds row, most repos first;
// a kind with no repo has count 0.
async fn list_kinds(State(state): State<AppState>) -> Result<Json<KindsResponse>, ApiError> {
    let kinds = store::count_kinds(&state.db).await?;
    Ok(Json(KindsResponse { kinds }))
}

// GET /github/languages
//
// Response: 200 { date, languages: [{ name, count }] } counting the latest day's 'overall' repos
// per language, most first, without repos that have no language. 404 when nothing is collected yet.
async fn list_languages(
    State(state): State<AppState>,
) -> Result<Json<LanguagesResponse>, ApiError> {
    let rows = store::count_languages(&state.db).await?;
    let date = rows
        .first()
        .map(|first| first.snapshot_date)
        .ok_or(ApiError::NotFound)?;
    let languages = rows.into_iter().map(|row| row.language).collect();
    Ok(Json(LanguagesResponse { date, languages }))
}

// GET /github/overall?date=YYYY-MM-DD&limit=&offset=&lang=&kind=
//
// Response: 200 { date, repos } with the day's 'overall' repos by rank after skipping offset rows
// (latest day when date is absent, limit 100 by default, capped at 1000); repos is empty past the end.
// lang and kind keep only repos that match both, before offset and limit; no match is 200 with no repos.
// 400 on a malformed date; 404 when that day has no rows.
async fn list_overall(
    State(state): State<AppState>,
    Query(query): Query<ListRankingQuery>,
) -> Result<Json<RankingResponse>, ApiError> {
    list_category_ranking(&state, "overall", &query).await
}

// GET /github/trending?since=daily|monthly&date=YYYY-MM-DD&limit=&offset=&lang=&kind=
//
// Response: the same as GET /github/overall, read from 'trending-daily' (since absent or daily)
// or 'trending-monthly' (since=monthly). 400 on any other since.
async fn list_trending(
    State(state): State<AppState>,
    Query(query): Query<ListRankingQuery>,
) -> Result<Json<RankingResponse>, ApiError> {
    let category = pick_trending_category(query.since.as_deref())?;
    list_category_ranking(&state, category, &query).await
}

/// Returns one page of `category`'s ranking for the query's date, limit, offset, lang and kind;
/// BadRequest on a malformed date, NotFound when that day has no rows.
async fn list_category_ranking(
    state: &AppState,
    category: &str,
    query: &ListRankingQuery,
) -> Result<Json<RankingResponse>, ApiError> {
    let date = parse_date(query.date.as_deref())?;
    let limit = clamp_limit(query.limit);
    let offset = clamp_offset(query.offset);
    let language = query.lang.as_deref();
    let kind = query.kind.as_deref();
    let rows =
        store::list_ranking(&state.db, category, date, language, kind, limit, offset).await?;
    let snapshot_date = match rows.first() {
        Some(first) => first.snapshot_date,
        None => day_of_empty_page(state, category, date, language.or(kind), offset).await?,
    };
    let repos = rows.into_iter().map(|row| row.repo).collect();
    Ok(Json(RankingResponse {
        date: snapshot_date,
        repos,
    }))
}

/// Maps ?since= to its snapshot category: absent or "daily" is trending-daily, "monthly" is
/// trending-monthly; BadRequest on anything else.
fn pick_trending_category(since: Option<&str>) -> Result<&'static str, ApiError> {
    match since {
        None | Some("daily") => Ok("trending-daily"),
        Some("monthly") => Ok("trending-monthly"),
        Some(other) => Err(ApiError::BadRequest(format!(
            "since must be daily or monthly: {other}"
        ))),
    }
}

/// Finds the day an empty page (past the end, or no repo matching a `filter` such as lang or kind)
/// belongs to, so it can answer 200 with no repos; NotFound when the day itself has no rows.
async fn day_of_empty_page(
    state: &AppState,
    category: &str,
    date: Option<NaiveDate>,
    filter: Option<&str>,
    offset: i64,
) -> Result<NaiveDate, ApiError> {
    if !can_page_be_empty(filter, offset) {
        return Err(ApiError::NotFound);
    }
    let first_rows = store::list_ranking(&state.db, category, date, None, None, 1, 0).await?;
    first_rows
        .first()
        .map(|first| first.snapshot_date)
        .ok_or(ApiError::NotFound)
}

/// Returns true when an empty page may still belong to a day with rows: a lang or kind filter
/// or an offset past the start; false means the day itself is missing.
fn can_page_be_empty(filter: Option<&str>, offset: i64) -> bool {
    filter.is_some() || offset > 0
}

/// Parses ?date= as YYYY-MM-DD; None when absent, BadRequest when malformed.
fn parse_date(raw: Option<&str>) -> Result<Option<NaiveDate>, ApiError> {
    let Some(raw) = raw else {
        return Ok(None);
    };
    NaiveDate::parse_from_str(raw, "%Y-%m-%d")
        .map(Some)
        .map_err(|_| ApiError::BadRequest(format!("date must be YYYY-MM-DD: {raw}")))
}

/// Turns ?limit= into a row count between 1 and MAX_LIMIT, DEFAULT_LIMIT when absent.
fn clamp_limit(raw: Option<i64>) -> i64 {
    raw.unwrap_or(DEFAULT_LIMIT).clamp(1, MAX_LIMIT)
}

/// Turns ?offset= into rows to skip; negative or absent is 0.
fn clamp_offset(raw: Option<i64>) -> i64 {
    raw.unwrap_or(0).max(0)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parse_date_absent_is_none() {
        assert_eq!(parse_date(None).unwrap(), None);
    }

    #[test]
    fn parse_date_reads_the_day() {
        let expected = NaiveDate::from_ymd_opt(2026, 11, 3);
        assert_eq!(parse_date(Some("2026-11-03")).unwrap(), expected);
    }

    #[test]
    fn clamp_limit_caps_at_max() {
        assert_eq!(clamp_limit(Some(5000)), 1000);
    }

    #[test]
    fn first_page_without_language_cannot_be_empty() {
        assert!(!can_page_be_empty(None, 0));
    }

    #[test]
    fn first_page_with_language_can_be_empty() {
        assert!(can_page_be_empty(Some("Nope"), 0));
    }

    #[test]
    fn clamp_offset_turns_negative_into_zero() {
        assert_eq!(clamp_offset(Some(-5)), 0);
    }

    #[test]
    fn trending_without_since_is_daily() {
        assert_eq!(pick_trending_category(None).unwrap(), "trending-daily");
    }

    #[test]
    fn trending_since_daily_is_daily() {
        assert_eq!(
            pick_trending_category(Some("daily")).unwrap(),
            "trending-daily"
        );
    }

    #[test]
    fn trending_since_monthly_is_monthly() {
        assert_eq!(
            pick_trending_category(Some("monthly")).unwrap(),
            "trending-monthly"
        );
    }

    #[test]
    fn trending_since_weekly_is_bad_request() {
        assert!(pick_trending_category(Some("weekly")).is_err());
    }

    #[test]
    fn join_full_name_puts_a_slash_between() {
        assert_eq!(
            join_full_name("kubernetes", "kubernetes"),
            "kubernetes/kubernetes"
        );
    }

    #[test]
    fn kind_name_in_lowercase_is_ok() {
        assert!(check_kind_name("game").is_ok());
    }

    #[test]
    fn kind_name_with_uppercase_is_bad_request() {
        assert!(check_kind_name("Game").is_err());
    }

    #[test]
    fn kind_name_with_space_is_bad_request() {
        assert!(check_kind_name("data db").is_err());
    }
}
