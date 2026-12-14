import RepoModal from "@/components/github/RepoModal";
import SettingsModal from "@/components/github/SettingsModal";
import { kindUrl, repoKindUrl } from "@/components/github/kind-api";
import { rankDelta } from "@/components/github/rank-delta";
import LoadMoreSentinel from "@/components/molecules/LoadMoreSentinel";
import { RUST_API } from "@/lib/api-base";
import { rustApi } from "@/lib/api/client";
import { getValidAccessToken } from "@/lib/auth/token";
import { useAuth } from "@/lib/context/auth-context";
import { useToast } from "@/lib/context/toast-context";
import "@/lib/i18n";
import { apiPut } from "@/lib/query/query";
import {
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

export type RepoRow = {
  rank: number;
  full_name: string;
  url: string;
  description: string | null;
  description_ko: string | null;
  description_ja: string | null;
  stars: number;
  language: string | null;
  topics: string[];
  repo_created_at: string;
  stars_today: number | null;
  kind: string | null;
  languages: string[];
  prev_rank: number | null;
};

const TABS = ["overall", "trending-daily", "trending-monthly"];
const PAGE_SIZE = 100;

type LanguageCount = { name: string; count: number };
export type KindCount = { name: string; description: string; count: number };

/**
 * Reads one page of the latest day's ranking for a tab from the rust api.
 *
 * @param tab - "overall", "trending-daily" or "trending-monthly"
 * @param offset - rows already loaded
 * @param kind - "ai-llm", or "" for every kind
 * @param lang - "Rust", or "" for every language
 * @returns the page's repos by rank; [] past the end or when the api has no day yet (404)
 */
async function fetchRanking(
  tab: string,
  offset: number,
  kind: string,
  lang: string,
): Promise<RepoRow[]> {
  const kindQuery = kind || undefined;
  const langQuery = lang || undefined;
  let result;
  if (tab.startsWith("trending-")) {
    const since = tab === "trending-daily" ? "daily" : "monthly";
    result = await rustApi.GET("/github/trending", {
      params: {
        query: {
          since,
          limit: PAGE_SIZE,
          offset,
          kind: kindQuery,
          lang: langQuery,
        },
      },
    });
  } else {
    result = await rustApi.GET("/github/overall", {
      params: {
        query: {
          limit: PAGE_SIZE,
          offset,
          kind: kindQuery,
          lang: langQuery,
        },
      },
    });
  }
  const { data, response } = result;
  if (response.status === 404) return [];
  if (!data) throw new Error(`GET ${response.url}: ${response.status}`);
  return data.repos;
}

/**
 * Reads the latest day's languages for the filter, most repos first.
 *
 * @returns [{ name: "TypeScript", count: 21 }, ...]; [] when the api has no day yet (404)
 */
async function fetchLanguages(): Promise<LanguageCount[]> {
  const { data, response } = await rustApi.GET("/github/languages");
  if (response.status === 404) return [];
  if (!data) throw new Error(`GET /github/languages: ${response.status}`);
  return data.languages;
}

/**
 * Reads the classified kinds for the filter, most repos first.
 *
 * @returns [{ name: "ai-llm", count: 12 }, ...]; [] before anything is classified
 */
async function fetchKinds(): Promise<KindCount[]> {
  const { data, response } = await rustApi.GET("/github/kinds");
  if (!data) throw new Error(`GET /github/kinds: ${response.status}`);
  return data.kinds;
}

/**
 * Sets one repo's kind by hand. Needs the admin login.
 *
 * @param fullName - "kubernetes/kubernetes"
 * @param kind - a name from GET /github/kinds, e.g. "infra-devops"
 * @returns resolves once the api answers 2xx; throws otherwise
 */
async function saveRepoKind(fullName: string, kind: string): Promise<void> {
  const token = await getValidAccessToken();
  await apiPut(
    `${RUST_API}${repoKindUrl(fullName)}`,
    { kind },
    { headers: { Authorization: `Bearer ${token}` } },
  );
}

/**
 * Adds a kind or replaces its description. Needs the admin login.
 *
 * @param name - "game"
 * @param description - "game engines, games, emulators"
 * @returns resolves once the api answers 2xx; throws otherwise
 */
async function saveKind(name: string, description: string): Promise<void> {
  const token = await getValidAccessToken();
  await apiPut(
    `${RUST_API}${kindUrl(name)}`,
    { description },
    { headers: { Authorization: `Bearer ${token}` } },
  );
}

const CELL =
  "border-b border-gray-700 px-3 py-2 text-left dark:border-gray-600";
const WIDE_ONLY_CELL = `${CELL} hidden sm:table-cell`;

/**
 * Today's GitHub ranking: one tab per category, a one-line row per repo, 100 more rows each time the table end scrolls into view.
 *
 * @param props - { lan: "ko" | "en" | "ja" from the URL }
 * @returns the tab row and the ranking table
 */
export default function GithubRank({ lan }: { lan: string }) {
  const { t, i18n } = useTranslation();
  useEffect(() => {
    i18n.changeLanguage(lan);
  }, [lan, i18n]);
  const [tab, setTab] = useState(TABS[0]);
  const [selected, setSelected] = useState<RepoRow | null>(null);
  const [kind, setKind] = useState("");
  const [lang, setLang] = useState("");
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const { isAdmin } = useAuth();
  const { data: kinds = [] } = useQuery({
    queryKey: ["github", "kinds"],
    queryFn: fetchKinds,
  });
  const { data: languages = [] } = useQuery({
    queryKey: ["github", "languages"],
    queryFn: fetchLanguages,
  });
  const {
    data: pages,
    isSuccess,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["github", tab, kind, lang],
    queryFn: ({ pageParam }) => fetchRanking(tab, pageParam, kind, lang),
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length === 0 ? undefined : allPages.flat().length,
  });
  const repos = pages?.pages.flat() ?? [];
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  /**
   * Saves the kind picked in the modal, then reloads the table and the kind filter.
   *
   * @param repo - the row open in the modal
   * @param newKind - "infra-devops"
   */
  async function changeRepoKind(repo: RepoRow, newKind: string) {
    try {
      await saveRepoKind(repo.full_name, newKind);
    } catch (error) {
      showToast(String(error), "error");
      return;
    }
    setSelected({ ...repo, kind: newKind });
    await queryClient.invalidateQueries({ queryKey: ["github"] });
  }

  /**
   * Saves a kind from the settings modal, then reloads the kind list.
   *
   * @param name - "game"
   * @param description - "game engines, games, emulators"
   * @returns true once saved; false after showing the error as a toast
   */
  async function saveKindFromSettings(
    name: string,
    description: string,
  ): Promise<boolean> {
    try {
      await saveKind(name, description);
    } catch (error) {
      showToast(String(error), "error");
      return false;
    }
    await queryClient.invalidateQueries({ queryKey: ["github", "kinds"] });
    return true;
  }

  return (
    <div className="mx-auto max-w-5xl px-4 pt-20 pb-6 md:pt-6">
      <div className="mb-4 flex flex-wrap gap-2 text-sm">
        <div className="flex w-full gap-2 sm:w-auto">
          {TABS.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={
                key === tab
                  ? "rounded-md bg-gray-700 px-3 py-1 text-white dark:bg-slate-50 dark:text-black"
                  : "rounded-md border border-gray-400 px-3 py-1 dark:border-gray-600"
              }
            >
              {key}
            </button>
          ))}
        </div>
        <select
          value={kind}
          onChange={(event) => setKind(event.target.value)}
          aria-label={t("github_col_kind")}
          className="min-w-0 flex-1 rounded-md sm:ml-auto sm:flex-none border border-gray-400 bg-transparent px-2 py-1 dark:border-gray-600"
        >
          <option value="">{t("github_kind_all")}</option>
          {kinds.map((kindCount) => (
            <option key={kindCount.name} value={kindCount.name}>
              {kindCount.name} ({kindCount.count})
            </option>
          ))}
        </select>
        <select
          value={lang}
          onChange={(event) => setLang(event.target.value)}
          aria-label={t("github_col_language")}
          className="min-w-0 flex-1 rounded-md sm:flex-none border border-gray-400 bg-transparent px-2 py-1 dark:border-gray-600"
        >
          <option value="">{t("github_lang_all")}</option>
          {languages.map((language) => (
            <option key={language.name} value={language.name}>
              {language.name} ({language.count})
            </option>
          ))}
        </select>
        {isAdmin && (
          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            aria-label={t("github_settings")}
            className="rounded-md border border-gray-400 px-2 py-1 dark:border-gray-600"
          >
            ⚙
          </button>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className={CELL}>{t("github_col_rank")}</th>
              <th className={CELL}>{t("github_col_delta")}</th>
              <th className={CELL}>{t("github_col_name")}</th>
              <th className={CELL}>{t("github_col_stars")}</th>
              <th className={WIDE_ONLY_CELL}>{t("github_col_language")}</th>
              <th className={WIDE_ONLY_CELL}>{t("github_col_kind")}</th>
            </tr>
          </thead>
          <tbody>
            {repos.map((repo) => (
              <tr
                key={repo.full_name}
                onClick={() => setSelected(repo)}
                className="cursor-pointer hover:bg-gray-100 dark:hover:bg-neutral-800"
              >
                <td className={CELL}>{repo.rank}</td>
                <td className={CELL}>{rankDelta(repo.prev_rank, repo.rank)}</td>
                <td className={`${CELL} break-all`}>{repo.full_name}</td>
                <td className={CELL}>{repo.stars.toLocaleString("en-US")}</td>
                <td className={WIDE_ONLY_CELL}>{repo.language ?? "—"}</td>
                <td className={WIDE_ONLY_CELL}>{repo.kind ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {hasNextPage && !isFetchingNextPage && (
          <LoadMoreSentinel onHit={fetchNextPage} />
        )}
        {isSuccess && repos.length === 0 && (
          <p className="py-6 text-center text-sm">{t("github_empty")}</p>
        )}
      </div>
      <RepoModal
        repo={selected}
        kinds={kinds}
        onKindChange={changeRepoKind}
        onClose={() => setSelected(null)}
      />
      <SettingsModal
        isOpen={isSettingsOpen}
        kinds={kinds}
        onSaveKind={saveKindFromSettings}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
}
