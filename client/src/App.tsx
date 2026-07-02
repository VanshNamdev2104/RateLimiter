import { useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import AppRouter from "./routes/AppRouter";
import { useAuthStore } from "./store/auth.store";
import { useThemeStore } from "./store/theme.store";
import { authService } from "./services/auth.service";

import ErrorBoundary from "./components/common/ErrorBoundary";

// Initialize TanStack Query Client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

export default function App() {
  const { setSession, logoutStore, setLoading } = useAuthStore();
  const initializeTheme = useThemeStore((state) => state.initializeTheme);

  // Initialize theme & session recovery on application boot
  useEffect(() => {
    initializeTheme();

    const recoverSession = async () => {
      try {
        const response = await authService.getMe();
        if (response.success && response.data) {
          // If profile check succeeded, set user session
          // Note: The Axios interceptor handles refreshing the token if needed
          const token = useAuthStore.getState().token;
          setSession(response.data.user, token || "");
        } else {
          logoutStore();
        }
      } catch (err) {
        logoutStore();
      } finally {
        setLoading(false);
      }
    };

    recoverSession();
  }, [setSession, logoutStore, setLoading, initializeTheme]);

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AppRouter />
        <Toaster position="top-right" richColors theme="system" />
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
