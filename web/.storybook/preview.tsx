import { AuthProvider } from "@/lib/context/auth-context";
import { LoginModalProvider } from "@/lib/context/login-modal-context";
import { ToastProvider } from "@/lib/context/toast-context";
import type { Preview } from "@storybook/react-vite";
import { sb } from "storybook/test";
import "../styles/globals.css";

// Lets a story hand a component the address it would have on the blog; the path is relative, aliases do not work here.
sb.mock(import("../lib/hooks/useClientPathname.ts"), { spy: true });

const preview: Preview = {
  decorators: [
    (Story) => (
      <AuthProvider>
        <LoginModalProvider>
          <ToastProvider>
            <Story />
          </ToastProvider>
        </LoginModalProvider>
      </AuthProvider>
    ),
  ],
};

export default preview;
