"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import {
  ArrowRight,
  Eye,
  EyeOff,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import { authService } from "@/services/auth.service";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z
    .string()
    .min(1, "Password is required.")
    .max(72, "Password is too long."),
});

type LoginFormData = z.infer<typeof loginSchema>;

export function LoginForm() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);

  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(data: LoginFormData) {
    setServerError("");

    try {
      await authService.login(data);

      router.replace("/dashboard");
      router.refresh();
    } catch (error) {
      setServerError(
        error instanceof Error
          ? error.message
          : "Unable to sign in.",
      );
    }
  }

  const inputClass =
    "h-12 w-full rounded-lg border border-slate-300 " +
    "bg-white px-4 text-sm text-slate-900 outline-none " +
    "transition focus:border-blue-600 focus:ring-2 " +
    "focus:ring-blue-600/10 disabled:opacity-50";

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="mt-8 space-y-5"
      noValidate
    >
      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg
          border border-red-200 bg-red-50 p-4
          text-sm text-red-700"
        >
          <AlertCircle size={18} className="shrink-0" />

          <span>{serverError}</span>
        </div>
      )}

      <div>
        <label
          htmlFor="email"
          className="mb-2 block text-sm font-medium"
        >
          Email address
        </label>

        <input
          id="email"
          type="email"
          autoComplete="username"
          placeholder="operator@smartgate.test"
          disabled={isSubmitting}
          aria-invalid={Boolean(errors.email)}
          className={inputClass}
          {...register("email")}
        />

        {errors.email && (
          <p className="mt-1 text-xs text-red-600">
            {errors.email.message}
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="password"
          className="mb-2 block text-sm font-medium"
        >
          Password
        </label>

        <div className="relative">
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.password)}
            className={`${inputClass} pr-12`}
            {...register("password")}
          />

          <button
            type="button"
            aria-label={
              showPassword
                ? "Hide password"
                : "Show password"
            }
            onClick={() =>
              setShowPassword((value) => !value)
            }
            className="absolute inset-y-0 right-3
            flex items-center text-slate-500"
          >
            {showPassword ? (
              <EyeOff size={18} />
            ) : (
              <Eye size={18} />
            )}
          </button>
        </div>

        {errors.password && (
          <p className="mt-1 text-xs text-red-600">
            {errors.password.message}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="flex h-12 w-full items-center
        justify-center gap-2 rounded-lg bg-blue-600
        text-sm font-semibold text-white transition
        hover:bg-blue-700 disabled:cursor-not-allowed
        disabled:opacity-60"
      >
        {isSubmitting ? (
          <>
            <LoaderCircle
              size={18}
              className="animate-spin"
            />

            Signing in...
          </>
        ) : (
          <>
            Sign in
            <ArrowRight size={18} />
          </>
        )}
      </button>
    </form>
  );
}