import { rustApi } from "@/lib/api/client";
import type { paths } from "@/lib/api/schema/rust";
import type { Meta, StoryObj } from "@storybook/react-vite";
import GithubRank from "./GithubRank";

type OverallAnswer =
  paths["/github/overall"]["get"]["responses"][200]["content"]["application/json"];
type LanguagesAnswer =
  paths["/github/languages"]["get"]["responses"][200]["content"]["application/json"];
type KindsAnswer =
  paths["/github/kinds"]["get"]["responses"][200]["content"]["application/json"];
type Repo = OverallAnswer["repos"][number];

/**
 * Build one ranking row with only what changes between rows filled in.
 *
 * @param rank - 1
 * @param fullName - "kubernetes/kubernetes"
 * @param stars - 112000
 * @param language - "Go"
 * @param kind - "infra-devops"
 * @returns a row as GET /github/overall answers it
 */
function oneRepo(
  rank: number,
  fullName: string,
  stars: number,
  language: string,
  kind: string,
): Repo {
  return {
    rank,
    full_name: fullName,
    url: `https://github.com/${fullName}`,
    description: null,
    description_ko: null,
    description_ja: null,
    stars,
    language,
    topics: [],
    repo_created_at: "2014-06-06T22:56:04Z",
    stars_today: null,
    kind,
    languages: [language],
    prev_rank: rank,
  };
}

const ranking = {
  date: "2026-12-16",
  repos: [
    oneRepo(1, "kubernetes/kubernetes", 112000, "Go", "infra-devops"),
    oneRepo(2, "redis/redis", 68000, "C", "database"),
    oneRepo(3, "golang/go", 126000, "Go", "language"),
  ],
} satisfies OverallAnswer;

const languages = {
  date: "2026-12-16",
  languages: [
    {
      name: "Go",
      count: 2,
    },
    {
      name: "C",
      count: 1,
    },
  ],
} satisfies LanguagesAnswer;

const kinds = {
  kinds: [
    {
      name: "database",
      description: "databases, caches",
      count: 1,
    },
    {
      name: "infra-devops",
      description: "orchestration, CI, cloud tooling",
      count: 1,
    },
    {
      name: "language",
      description: "programming languages, compilers",
      count: 1,
    },
  ],
} satisfies KindsAnswer;

const notFound = () => new Response(null, { status: 404 });

/**
 * Make rustApi answer each of the three GitHub endpoints instead of calling the server.
 *
 * @param answers - { overall, languages, kinds }: a function that makes each endpoint's response
 * @returns cleanup that removes the fake answer, for Storybook to call after the story
 */
function answerGithub(answers: {
  overall: (offset: number) => Response;
  languages: () => Response;
  kinds: () => Response;
}): () => void {
  const fakeAnswer = {
    onRequest: ({
      schemaPath,
      params,
    }: {
      schemaPath: string;
      params: { query?: Record<string, unknown> };
    }) => {
      if (schemaPath === "/github/overall") {
        return answers.overall(Number(params.query?.offset ?? 0));
      } else if (schemaPath === "/github/languages") {
        return answers.languages();
      } else if (schemaPath === "/github/kinds") {
        return answers.kinds();
      }
      return undefined;
    },
  };
  rustApi.use(fakeAnswer);
  return () => rustApi.eject(fakeAnswer);
}

const meta = {
  component: GithubRank,
  // endpoints-list reads these from index.json to link each endpoint to this story.
  tags: [
    "endpoint:rust GET /github/overall",
    "endpoint:rust GET /github/languages",
    "endpoint:rust GET /github/kinds",
  ],
  args: { lan: "ko" },
} satisfies Meta<typeof GithubRank>;

export default meta;

export const WithRanking: StoryObj<typeof meta> = {
  name: "순위 있음",
  beforeEach: () =>
    answerGithub({
      // The table asks for the next page once its end scrolls into view; an empty page stops it.
      overall: (offset) =>
        Response.json(offset === 0 ? ranking : { ...ranking, repos: [] }),
      languages: () => Response.json(languages),
      kinds: () => Response.json(kinds),
    }),
};

export const NoRankingYet: StoryObj<typeof meta> = {
  name: "아직 없음",
  beforeEach: () =>
    answerGithub({
      overall: notFound,
      languages: notFound,
      kinds: () => Response.json({ kinds: [] } satisfies KindsAnswer),
    }),
};
