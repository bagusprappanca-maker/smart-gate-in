import { NextResponse } from "next/server";

export const SESSION_COOKIE = "smart_gate_session";

export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.SESSION_COOKIE_SECURE === "true",
  sameSite: "strict" as const,
  path: "/",
};

export async function backendFetch(
  path: string,
  options: RequestInit = {},
  token?: string,
): Promise<Response> {
  const baseUrl =
    process.env.BACKEND_INTERNAL_URL ||
    "http://backend:8000";

  const headers = new Headers(options.headers);

  headers.set("Accept", "application/json");

  if (options.body) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const method = options.method || "GET";
  const startedAt = performance.now();

  try {
    const response = await fetch(
      `${baseUrl}/api/${path}`,
      {
        ...options,
        headers,
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(15000),
      },
    );

    const duration = Math.round(
      performance.now() - startedAt,
    );

    if (process.env.NODE_ENV === "development") {
      console.info(
        `[BFF] ${method} /api/${path.split("?")[0]} ` +
        `-> ${response.status} (${duration}ms)`,
      );
    }

    return response;
  } catch (error) {
    const duration = Math.round(
      performance.now() - startedAt,
    );

    console.error(
      `[BFF] ${method} /api/${path.split("?")[0]} ` +
      `failed after ${duration}ms`,
    );

    throw error;
  }
}

export function isTrustedOrigin(request: Request): boolean {
  const allowedOrigin =
    process.env.APP_ORIGIN || "http://localhost:3000";

  return request.headers.get("origin") === allowedOrigin;
}

export function apiError(
  message: string,
  status: number,
  code: string,
) {
  return NextResponse.json(
    {
      success: false,
      message,
      code,
      data: null,
    },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}

export function forwardResponse(response: Response) {
  const headers = new Headers({
    "Cache-Control": "private, no-store",
  });

  for (const name of [
    "content-type",
    "content-disposition",
    "retry-after",
  ]) {
    const value = response.headers.get(name);

    if (value) {
      headers.set(name, value);
    }
  }

  return new NextResponse(response.body, {
    status: response.status,
    headers,
  });
}