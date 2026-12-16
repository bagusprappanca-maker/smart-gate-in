import { NextResponse } from "next/server";

import type { ApiResponse } from "@/types/api";
import type { BackendLoginData } from "@/types/auth";

import {
  apiError,
  backendFetch,
  forwardResponse,
  isTrustedOrigin,
  SESSION_COOKIE,
  SESSION_COOKIE_OPTIONS,
} from "@/lib/server/backend";

export async function POST(request: Request) {
  if (!isTrustedOrigin(request)) {
    return apiError(
      "Invalid request origin.",
      403,
      "INVALID_ORIGIN",
    );
  }

  let credentials: unknown;

  try {
    credentials = await request.json();
  } catch {
    return apiError(
      "Invalid JSON request.",
      400,
      "INVALID_JSON",
    );
  }

  try {
    const response = await backendFetch("login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });

    if (!response.ok) {
      return forwardResponse(response);
    }

    const result: ApiResponse<BackendLoginData> =
      await response.json();

    const data = result.data;

    if (!result.success || !data?.access_token || !data.user) {
      return apiError(
        "Invalid authentication response.",
        502,
        "INVALID_AUTH_RESPONSE",
      );
    }

    const expiresAt = new Date(data.expires_at);

    if (
      !Number.isFinite(expiresAt.getTime()) ||
      expiresAt.getTime() <= Date.now()
    ) {
      return apiError(
        "Invalid token expiration.",
        502,
        "INVALID_AUTH_RESPONSE",
      );
    }

    const clientResponse = NextResponse.json(
      {
        success: true,
        message: result.message,
        data: data.user,
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );

    clientResponse.cookies.set(
      SESSION_COOKIE,
      data.access_token,
      {
        ...SESSION_COOKIE_OPTIONS,
        expires: expiresAt,
      },
    );

    return clientResponse;
  } catch {
    return apiError(
      "Authentication service unavailable.",
      503,
      "SERVICE_UNAVAILABLE",
    );
  }
}