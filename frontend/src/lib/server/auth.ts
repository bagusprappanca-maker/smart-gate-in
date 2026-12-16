import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import type { ApiResponse } from "@/types/api";
import type { User } from "@/types/auth";

import {
  backendFetch,
  SESSION_COOKIE,
} from "./backend";

export async function getCurrentUser(): Promise<User | null> {
  const cookieStore = await cookies();

  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (!token) {
    return null;
  }

  const response = await backendFetch("user", {}, token);

  if (response.status === 401) {
    return null;
  }

  if (!response.ok) {
    throw new Error("Authentication service unavailable.");
  }

  const result: ApiResponse<User> = await response.json();

  return result.success ? result.data : null;
}

export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}