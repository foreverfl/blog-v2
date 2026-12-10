import type { KindCount, RepoRow } from "@/components/github/GithubRank";
import { pickDescription } from "@/components/github/description";
import { useAuth } from "@/lib/context/auth-context";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

type RepoModalProps = {
  /** The repo to show, or null to keep the dialog closed. */
  repo: RepoRow | null;
  /** Every kind from GET /github/kinds, offered to the admin as choices. */
  kinds: KindCount[];
  onKindChange: (repo: RepoRow, kind: string) => void;
  onClose: () => void;
};

/**
 * Native dialog for one repo row: the name linking to GitHub, description in the page language (original below it when translated), topics, category, languages, stars and creation date.
 * The admin sees the category as a select that saves on change.
 *
 * @param props - { repo, kinds, onKindChange, onClose }
 * @returns the dialog, open whenever repo is not null
 */
export default function RepoModal({
  repo,
  kinds,
  onKindChange,
  onClose,
}: RepoModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { isAdmin } = useAuth();
  const { t, i18n } = useTranslation();
  const shownDescription = repo ? pickDescription(i18n.language, repo) : null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (repo && !dialog.open) dialog.showModal();
    else if (!repo && dialog.open) dialog.close();
  }, [repo]);

  return (
    <dialog
      ref={dialogRef}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
      className="m-auto w-[95vw] max-w-xl rounded-lg bg-white p-0 text-gray-900 backdrop:bg-black/50 dark:bg-[#090909] dark:text-gray-100"
    >
      {repo && (
        <div className="p-6">
          <h2 className="text-lg font-bold">
            <a
              href={repo.url}
              target="_blank"
              rel="noreferrer"
              className="underline"
            >
              {repo.full_name}
            </a>
          </h2>
          <p className="mt-2 whitespace-pre-wrap text-sm">
            {shownDescription ?? "—"}
          </p>
          {repo.description && shownDescription !== repo.description && (
            <p className="mt-1 whitespace-pre-wrap text-xs text-gray-500">
              {repo.description}
            </p>
          )}
          {repo.topics.length > 0 && (
            <ul
              aria-label={t("github_field_topics")}
              className="mt-3 flex flex-wrap gap-1"
            >
              {repo.topics.map((topic) => (
                <li
                  key={topic}
                  className="rounded-full bg-gray-100 px-2 py-0.5 text-xs dark:bg-neutral-800"
                >
                  {topic}
                </li>
              ))}
            </ul>
          )}
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
            <dt>{t("github_field_kind")}</dt>
            <dd>
              {isAdmin ? (
                <select
                  value={repo.kind ?? ""}
                  onChange={(event) => onKindChange(repo, event.target.value)}
                  aria-label={t("github_field_kind")}
                  className="rounded-md border border-gray-400 bg-transparent px-2 py-0.5 dark:border-gray-600"
                >
                  {repo.kind === null && <option value="">—</option>}
                  {kinds.map((kindCount) => (
                    <option key={kindCount.name} value={kindCount.name}>
                      {kindCount.name}
                    </option>
                  ))}
                </select>
              ) : (
                (repo.kind ?? "—")
              )}
            </dd>
            <dt>{t("github_col_language")}</dt>
            <dd>
              {repo.languages.length > 0 ? repo.languages.join(", ") : "—"}
            </dd>
            <dt>{t("github_col_stars")}</dt>
            <dd>{repo.stars.toLocaleString("en-US")}</dd>
            {repo.stars_today !== null && (
              <>
                <dt>{t("github_field_stars_today")}</dt>
                <dd>{repo.stars_today.toLocaleString("en-US")}</dd>
              </>
            )}
            <dt>{t("github_field_created_at")}</dt>
            <dd>{repo.repo_created_at.slice(0, 10)}</dd>
          </dl>
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded px-4 py-2 text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-neutral-800"
            >
              {t("close")}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
