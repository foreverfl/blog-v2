import { rustApi } from "@/lib/api/client";
import type { paths } from "@/lib/api/schema/rust";
import { useClientPathname } from "@/lib/hooks/useClientPathname";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { mocked } from "storybook/test";
import Comment from "./Comment";

type PostComments =
  paths["/comments/{classification}/{category}/{slug}"]["get"]["responses"][200]["content"]["application/json"];

/**
 * Make rustApi answer every request with these comments instead of calling the server.
 *
 * @param postComments - [{ id: "c1", username: "alice", content: "Nice post", reply: null, ... }]
 * @returns cleanup that removes the fake answer, for Storybook to call after the story
 */
function answerComments(postComments: PostComments): () => void {
  const fakeAnswer = { onRequest: () => Response.json(postComments) };
  rustApi.use(fakeAnswer);
  return () => rustApi.eject(fakeAnswer);
}

const meta = {
  component: Comment,
  // endpoints-list reads these from index.json to link each endpoint to this story.
  tags: ["endpoint:rust GET /comments/{classification}/{category}/{slug}"],
  beforeEach: () => {
    // Comment reads the post from the address; Storybook's own is /iframe.html, which has no slug.
    mocked(useClientPathname).mockReturnValue(
      "/ko/miscellaneous/my-thoughts/001-next-mdx-remote",
    );
  },
} satisfies Meta<typeof Comment>;

export default meta;

export const NoComments: StoryObj<typeof meta> = {
  name: "댓글 없음",
  beforeEach: () => answerComments([]),
};

export const TwoComments: StoryObj<typeof meta> = {
  name: "댓글 2개",
  beforeEach: () =>
    answerComments([
      {
        id: "comment-1",
        email: "alice@example.com",
        username: "alice",
        photo: null,
        content: "글 잘 읽었습니다. 예제가 그대로 돌아가네요.",
        created_at: "2026-12-01T09:00:00Z",
        reply: "읽어 주셔서 고맙습니다!",
        replied_at: "2026-12-02T10:30:00Z",
      },
      {
        id: "comment-2",
        email: "bob@example.com",
        username: "bob",
        photo: null,
        content: "다음 편도 기다리겠습니다.",
        created_at: "2026-12-03T14:15:00Z",
        reply: null,
        replied_at: null,
      },
    ]),
};
