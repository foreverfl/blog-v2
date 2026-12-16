import { AuthProvider } from "@/lib/context/auth-context";
import { LoginModalProvider } from "@/lib/context/login-modal-context";
import { ToastProvider } from "@/lib/context/toast-context";
import type { Preview } from "@storybook/react-vite";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { type ReactNode, useState } from "react";
import { sb } from "storybook/test";
import "../styles/globals.css";

// Lets a story hand a component the address it would have on the blog; the path is relative, aliases do not work here.
sb.mock(import("../lib/hooks/useClientPathname.ts"), { spy: true });

/**
 * Gives each story its own query cache, so one story's fake answers never show in the next.
 *
 * @param props - { children: the story }
 * @returns the story inside a QueryClientProvider made when the story mounts
 */
function FreshQueryClient({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

const preview: Preview = {
  decorators: [
    // Keyed by story id: Storybook re-renders the same tree when switching stories, which would keep the old client.
    (Story, context) => (
      <FreshQueryClient key={context.id}>
        <AuthProvider>
          <LoginModalProvider>
            <ToastProvider>
              <Story />
            </ToastProvider>
          </LoginModalProvider>
        </AuthProvider>
      </FreshQueryClient>
    ),
  ],
};

export default preview;
