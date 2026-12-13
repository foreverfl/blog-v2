import { rustApi } from "@/lib/api/client";
import type { paths } from "@/lib/api/schema/rust";
import type { Meta, StoryObj } from "@storybook/react-vite";
import Good from "./Good";

type LikeStatus =
  paths["/likes/{classification}/{category}/{slug}"]["get"]["responses"][200]["content"]["application/json"];

/**
 * Make rustApi answer every request with this like status instead of calling the server.
 *
 * @param likeStatus - { like_count: 3, liked: false }
 * @returns cleanup that removes the fake answer, for Storybook to call after the story
 */
function answerLikeStatus(likeStatus: LikeStatus): () => void {
  const fakeAnswer = { onRequest: () => Response.json(likeStatus) };
  rustApi.use(fakeAnswer);
  return () => rustApi.eject(fakeAnswer);
}

const meta = {
  component: Good,
  beforeEach: () => {
    // Good reads the post from the address; Storybook's own is /iframe.html, which has no slug.
    window.history.replaceState(
      null,
      "",
      "/ko/miscellaneous/my-thoughts/001-next-mdx-remote",
    );
  },
} satisfies Meta<typeof Good>;

export default meta;

export const NotLiked: StoryObj<typeof meta> = {
  beforeEach: () => answerLikeStatus({ like_count: 3, liked: false }),
};

export const Liked: StoryObj<typeof meta> = {
  beforeEach: () => answerLikeStatus({ like_count: 4, liked: true }),
};
