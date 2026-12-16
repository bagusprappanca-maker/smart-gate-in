import { cookies } from "next/headers";

import {
  apiError,
  backendFetch,
  forwardResponse,
  isTrustedOrigin,
  SESSION_COOKIE,
  SESSION_COOKIE_OPTIONS,
} from "@/lib/server/backend";

type RouteContext = {
  params: Promise<{
    path: string[];
  }>;
};

const allowedRoutes = [
  { method: "GET", pattern: /^user$/ },
  { method: "GET", pattern: /^tickets$/ },
  { method: "POST", pattern: /^tickets$/ },
  { method: "GET", pattern: /^tickets\/\d+$/ },
  { method: "GET", pattern: /^tickets\/\d+\/pdf$/ },
  { method: "POST", pattern: /^gate\/scan$/ },
  { method: "GET", pattern: /^integration-logs$/ },
  { method: "GET", pattern: /^gate-captures$/ },
  { method: "GET", pattern: /^gate-captures\/\d+\/image$/ },
];

async function handle(
  request: Request,
  context: RouteContext,
) {
  const { path } = await context.params;

  const endpoint = path.join("/");

  const method = request.method;

  const allowed = allowedRoutes.some(
    (route) =>
      route.method === method &&
      route.pattern.test(endpoint),
  );

  if (!allowed) {
    return apiError(
      "Endpoint not found.",
      404,
      "NOT_FOUND",
    );
  }

  if (method !== "GET" && !isTrustedOrigin(request)) {
    return apiError(
      "Invalid request origin.",
      403,
      "INVALID_ORIGIN",
    );
  }

  const cookieStore = await cookies();

  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (!token) {
    return apiError(
      "Unauthenticated. Please login.",
      401,
      "UNAUTHENTICATED",
    );
  }

  const query = new URL(request.url).search;

  try {
    const response = await backendFetch(
      `${endpoint}${query}`,
      {
        method,
        body:
          method === "POST"
            ? await request.text()
            : undefined,
      },
      token,
    );

    const result = forwardResponse(response);

    if (response.status === 401) {
      result.cookies.set(SESSION_COOKIE, "", {
        ...SESSION_COOKIE_OPTIONS,
        maxAge: 0,
      });
    }

    return result;
  } catch {
    return apiError(
      "Backend service unavailable.",
      503,
      "SERVICE_UNAVAILABLE",
    );
  }
}

export const GET = handle;
export const POST = handle;