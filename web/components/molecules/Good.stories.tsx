import type { Meta, StoryObj } from "@storybook/react-vite";
import Good from "./Good";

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

export const Default: StoryObj<typeof meta> = {};
