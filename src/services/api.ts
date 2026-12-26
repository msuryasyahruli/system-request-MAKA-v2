import axios, { AxiosError } from "axios";

// Vite exposes only VITE_* values. No credential or private key belongs here.
export const API_URL =
  import.meta.env.VITE_API_URL ?? "https://maka-system-api-v1.vercel.app";
const timeout = Number(import.meta.env.VITE_API_TIMEOUT_MS);

export interface ApiError extends Error {
  statusCode?: number;
  code?: string;
  details?: unknown;
  fieldErrors?: Record<string, string[]>;
  requestId?: string;
  retryAfterMs?: number;
  canceled?: boolean;
}

function retryAfterMs(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const seconds = Number(value);
  if (Number.isFinite(seconds)) return Math.max(0, seconds * 1000);
  const date = Date.parse(value);
  return Number.isFinite(date) ? Math.max(0, date - Date.now()) : undefined;
}

export function normalizeApiError(error: unknown): ApiError {
  if (!axios.isAxiosError(error)) {
    if (error instanceof Error) return error as ApiError;
    return Object.assign(new Error("Request failed"), { details: error });
  }
  const source = error as AxiosError<Record<string, unknown>>;
  const statusCode = source.response?.status;
  const body = source.response?.data;
  const canceled = source.code === "ERR_CANCELED";
  const code = typeof body?.code === "string" ? body.code : source.code;
  const backendMessage =
    typeof body?.message === "string" ? body.message : undefined;
  const defaults: Record<number, string> = {
    400: "Please check the request and try again.",
    401: "Your session has expired.",
    403: "You do not have access to this request.",
    404: "The requested item was not found.",
    409: "This request conflicts with an existing item.",
    422: "Please check the form fields.",
    429: "Too many requests. Please try again later.",
  };
  const message = canceled
    ? "Request canceled"
    : source.code === "ECONNABORTED"
      ? "The request timed out. Please try again."
      : statusCode && statusCode >= 500
        ? "The server is unavailable. Please try again."
        : (backendMessage ??
          (statusCode ? defaults[statusCode] : undefined) ??
          "Network error. Check your connection.");
  const headers = source.response?.headers;
  return Object.assign(new Error(message), {
    statusCode,
    code,
    details: body?.details,
    fieldErrors:
      body?.fieldErrors &&
      typeof body.fieldErrors === "object" &&
      !Array.isArray(body.fieldErrors)
        ? (body.fieldErrors as Record<string, string[]>)
        : undefined,
    requestId:
      typeof headers?.["x-request-id"] === "string"
        ? headers["x-request-id"]
        : undefined,
    retryAfterMs: retryAfterMs(headers?.["retry-after"]),
    canceled,
  });
}

const api = axios.create({
  baseURL: API_URL,
  timeout: Number.isFinite(timeout) && timeout > 0 ? timeout : 15000,
  headers: { Accept: "application/json" },
});

// The current API has no login, token, or refresh contract. Requests remain public.
// Reject absolute URLs so this client cannot be redirected to an untrusted origin.
api.interceptors.request.use((config) => {
  if (/^([a-z][a-z\d+.-]*:)?\/\//i.test(config.url ?? "")) {
    throw new Error("Absolute API URLs are not allowed");
  }
  return config;
});
api.interceptors.response.use(
  (response) => response,
  (error: unknown) => Promise.reject(normalizeApiError(error)),
);

export default api;
