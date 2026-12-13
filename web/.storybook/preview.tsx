import { AuthProvider } from "@/lib/context/auth-context";
import { LoginModalProvider } from "@/lib/context/login-modal-context";
import type { Preview } from "@storybook/react-vite";
import "../styles/globals.css";

const preview: Preview = {
  decorators: [
    (Story) => (
      <AuthProvider>
        <LoginModalProvider>
          <Story />
        </LoginModalProvider>
      </AuthProvider>
    ),
  ],
};

export default preview;
