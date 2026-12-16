import { authApi } from "@/lib/api/auth-client";
import { rustApi } from "@/lib/api/client";
import type { paths as authPaths } from "@/lib/api/schema/auth";
import type { paths as rustPaths } from "@/lib/api/schema/rust";
import { useClientPathname } from "@/lib/hooks/useClientPathname";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ComponentProps } from "react";
import { mocked } from "storybook/test";
import Trends from "./Trends";

type Me =
  authPaths["/me"]["get"]["responses"][200]["content"]["application/json"];
type LikedIds =
  rustPaths["/hackernews/likes"]["get"]["responses"][200]["content"]["application/json"];
type TrendItem = ComponentProps<typeof Trends>["items"][number];

const trendItems: TrendItem[] = [
  {
    id: "2026-12-16-1",
    hnId: 42000001,
    title: {
      en: "Show HN: A tiny Go tracer that fits on one screen",
      ko: "Show HN: 한 화면에 들어가는 작은 Go 트레이서",
      ja: "Show HN: 1画面に収まる小さなGoトレーサー",
    },
    type: "story",
    url: "https://example.com/tiny-go-tracer",
    score: 312,
    by: "gopher",
    time: 1765843200,
    content: null,
    summary: {
      en: "A 200-line tracer that prints each span as it ends.",
      ko: "span이 끝날 때마다 한 줄씩 찍는 200줄짜리 트레이서입니다.",
      ja: "spanが終わるたびに1行出力する200行のトレーサーです。",
    },
  },
  {
    id: "2026-12-16-2",
    hnId: 42000002,
    title: {
      en: "Why our Postgres backups took nine hours",
      ko: "우리 Postgres 백업이 아홉 시간 걸린 이유",
      ja: "Postgresのバックアップに9時間かかった理由",
    },
    type: "story",
    url: "https://example.com/postgres-backups",
    score: 158,
    by: "dba",
    time: 1765846800,
    content: null,
    summary: {
      en: "A single unindexed table was read in full on every backup.",
      ko: "인덱스 없는 테이블 하나를 백업마다 통째로 읽고 있었습니다.",
      ja: "インデックスのないテーブル1つを毎回まるごと読んでいました。",
    },
  },
];

const me: Me = {
  id: "user-1",
  email: "reader@example.com",
  username: "reader",
  photo: null,
  auth_provider: "github",
};

/**
 * Sign a reader in and make the servers answer with fakes instead of being called.
 *
 * @param likedIds - { ids: [42000001] }, what GET /hackernews/likes answers
 * @returns cleanup that signs the reader out and removes both fake answers
 */
function signInWithLikes(likedIds: LikedIds): () => void {
  const oneHourLater = Date.now() + 60 * 60 * 1000;
  localStorage.setItem("access_token", "storybook-token");
  localStorage.setItem("token_expires_at", String(oneHourLater));

  const fakeMe = { onRequest: () => Response.json(me) };
  const fakeLikes = { onRequest: () => Response.json(likedIds) };
  authApi.use(fakeMe);
  rustApi.use(fakeLikes);

  return () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("token_expires_at");
    authApi.eject(fakeMe);
    rustApi.eject(fakeLikes);
  };
}

const meta = {
  component: Trends,
  args: { items: trendItems },
  beforeEach: () => {
    // Trends picks the language from the address; Storybook's own is /iframe.html.
    mocked(useClientPathname).mockReturnValue("/ko");
  },
} satisfies Meta<typeof Trends>;

export default meta;

export const LoggedOut: StoryObj<typeof meta> = {
  name: "로그인 안 함",
};

export const OneLiked: StoryObj<typeof meta> = {
  name: "하나 누름",
  // endpoints-list reads these from index.json to link each endpoint to this story.
  tags: ["endpoint:rust GET /hackernews/likes"],
  beforeEach: () => signInWithLikes({ ids: [trendItems[0].hnId] }),
};
