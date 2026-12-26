import { QueryClient } from "@tanstack/react-query";
import type { ApiError } from "./api";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      refetchOnWindowFocus: false,
      retry: (count, error) => {
        const apiError = error as ApiError;
        return (
          count < 2 &&
          !apiError.canceled &&
          apiError.code !== "APPLICATION_ERROR" &&
          (!apiError.statusCode ||
            apiError.statusCode === 429 ||
            apiError.statusCode >= 500)
        );
      },
      retryDelay: (attempt, error) =>
        (error as ApiError).retryAfterMs ??
        Math.min(30_000, 1000 * 2 ** attempt),
    },
    mutations: { retry: false },
  },
});
