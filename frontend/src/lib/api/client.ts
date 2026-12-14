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
  error: unknown,
  fallbackMessage: string,
): T {
  if (error) {
    const errObj = error as { status?: number; data?: unknown; detail?: unknown };
    let message = fallbackMessage;

    if (typeof errObj.detail === "string") {
      message = errObj.detail;
    } else if (Array.isArray(errObj.detail) && errObj.detail[0]?.msg) {
      message = String(errObj.detail[0].msg);
    } else if (typeof errObj.data === "string") {
      message = errObj.data;
    }

    throw new ApiError(message, errObj.status);
  }

  if (data === undefined || data === null) {
    throw new ApiError(fallbackMessage);
  }

  return data;
}