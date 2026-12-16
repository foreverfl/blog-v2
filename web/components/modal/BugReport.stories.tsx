import { rustApi } from "@/lib/api/client";
import type { Meta, StoryObj } from "@storybook/react-vite";
import BugReport from "./BugReport";

/**
 * Make rustApi answer every request with this response instead of calling the server.
 *
 * @param makeResponse - () => new Response(null, { status: 202 })
 * @returns cleanup that removes the fake answer, for Storybook to call after the story
 */
function answerWith(makeResponse: () => Response): () => void {
  const fakeAnswer = { onRequest: makeResponse };
  rustApi.use(fakeAnswer);
  return () => rustApi.eject(fakeAnswer);
}

const meta = {
  component: BugReport,
  // endpoints-list reads these from index.json to link each endpoint to this story.
  tags: ["endpoint:rust POST /bug-reports"],
  args: { isOpen: true },
} satisfies Meta<typeof BugReport>;

export default meta;

export const SendSucceeds: StoryObj<typeof meta> = {
  name: "보내기 성공",
  beforeEach: () => answerWith(() => new Response(null, { status: 202 })),
};

export const SendFails: StoryObj<typeof meta> = {
  name: "보내기 실패",
  beforeEach: () =>
    answerWith(() =>
      Response.json({ error: "turnstile failed" }, { status: 403 }),
    ),
};
