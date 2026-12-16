import { cookies } from "next/headers";
import { NextResponse } from "next/server";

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

  const cookieStore = await cookies();

  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (token) {
    try {
      const response = await backendFetch(
        "logout",
        { method: "POST" },
        token,
      );

      if (!response.ok && response.status !== 401) {
        return forwardResponse(response);
      }
    } catch {
      return apiError(
        "Logout service unavailable. Please retry.",
        503,
        "SERVICE_UNAVAILABLE",
      );
    }
  }

  const response = NextResponse.json(
    {
      success: true,
      message: "Logged out successfully.",
      data: null,
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );

  response.cookies.set(SESSION_COOKIE, "", {
    ...SESSION_COOKIE_OPTIONS,
    maxAge: 0,
  });

  return response;
}