import type { ApiResponse } from "@/types/api";

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
    public readonly errors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<ApiResponse<T>> {
  const headers = new Headers(options.headers);

  headers.set("Accept", "application/json");

  if (options.body) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(path, {
    ...options,
    headers,
    credentials: "same-origin",
    cache: "no-store",
  });

  let result: ApiResponse<T>;

  try {
    result = await response.json();
  } catch {
    throw new ApiError(
      "Invalid response from server.",
      response.status,
    );
  }

  if (!response.ok || !result.success) {
    throw new ApiError(
      result.message || "Request failed.",
      response.status,
      result.code,
      result.errors,
    );
  }

  return result;
}