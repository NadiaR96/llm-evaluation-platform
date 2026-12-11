import createClient from "openapi-fetch";
import type { paths } from "@/lib/api/generated/openapi";

const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export const apiClient = createClient<paths>({
  baseUrl,
  headers: {
    "Content-Type": "application/json",
  },
});

export class ApiError extends Error {
  status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function assertApiData<T>(
  data: T | undefined,
  error: { status?: number; data?: unknown } | undefined,
  fallbackMessage: string,
): T {
  if (error) {
    const detail = typeof error.data === "string" ? error.data : fallbackMessage;
    throw new ApiError(detail, error.status);
  }

  if (!data) {
    throw new ApiError(fallbackMessage);
  }

  return data;
}
