import type { StorybookConfig } from "@storybook/react-vite";
import { fileURLToPath } from "node:url";

const config: StorybookConfig = {
  stories: ["../components/**/*.stories.tsx"],
  framework: "@storybook/react-vite",
  staticDirs: ["../public"],
  viteFinal: (viteConfig) => {
    // Same alias as tsconfig.json "@/*": ["./*"]; Storybook's vite does not read tsconfig paths.
    viteConfig.resolve ??= {};
    viteConfig.resolve.alias = {
      ...viteConfig.resolve.alias,
      "@": fileURLToPath(new URL("..", import.meta.url)),
    };
    return viteConfig;
  },
};

export default config;
