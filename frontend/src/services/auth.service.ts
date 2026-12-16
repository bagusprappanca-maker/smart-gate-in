import { apiFetch } from "@/lib/api-client";

import type {
  LoginCredentials,
  User,
} from "@/types/auth";

export const authService = {
  login(credentials: LoginCredentials) {
    return apiFetch<User>("/api/session/login", {
      method: "POST",
      body: JSON.stringify({
        ...credentials,
        device_name: "Smart Gate-In Web",
      }),
    });
  },

  me() {
    return apiFetch<User>("/api/ops/user");
  },

  logout() {
    return apiFetch<null>("/api/session/logout", {
      method: "POST",
    });
  },
};