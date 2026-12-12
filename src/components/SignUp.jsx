import { useState } from "react";
import authService, { getAuthErrorMessage } from "../appwrite/auth";
import appwriteService from "../appwrite/config";
import { Link, useNavigate } from "react-router-dom";
import { Input, Button } from "./index";
import AuthSplitLayout from "./AuthSplitLayout";
import { login } from "../store/authSlice";
import { useDispatch } from "react-redux";
import { useForm } from "react-hook-form";

function SignUp() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const dispatch = useDispatch();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ shouldFocusError: true });

  const create = async (data) => {
    setError("");
    try {
      const newUser = await authService.createAccount(data);
      if (!newUser) {
        throw new Error("Account creation did not start a session.");
      }
      const userData = await authService.getCurrentUser();
      if (!userData) {
        throw new Error("Could not load your account after signing up.");
      }
      try {
        await appwriteService.getOrCreateProfile(userData);
      } catch (profileError) {
        console.error("Could not initialize the author profile.", profileError);
      }
      dispatch(login({ userData }));
      navigate("/profile/edit?onboarding=1", { replace: true });
    } catch (signupError) {
      setError(getAuthErrorMessage(signupError, "signup"));
    }
  };

  return (
    <AuthSplitLayout
      eyebrow="Join the journal"
      title="Create your account."
      description="Build your profile and publish stories worth sharing."
    >
      <section className="relative w-full">
        <button
          type="button"
          onClick={() => navigate("/")}
          aria-label="Close sign up and return home"
          className="absolute right-0 top-0 flex h-9 w-9 items-center justify-center rounded-full text-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
        >
          <span aria-hidden="true">×</span>
        </button>

        <div className="mb-7 pr-12">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-700">
            Get started
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
            Create an account
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Start publishing your stories.
          </p>
        </div>

        <p className="mb-6 text-sm text-slate-600">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-indigo-700 hover:text-indigo-900"
          >
            Sign in
          </Link>
        </p>

        {error && (
          <p
            role="alert"
            className="mb-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit(create)} className="space-y-5">
          <Input
            label="Full name"
            placeholder="Your name"
            autoComplete="name"
            maxLength={128}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "signup-name-error" : undefined}
            className={errors.name ? "border-red-500" : ""}
            {...register("name", {
              required: "Enter your name.",
              validate: (value) => Boolean(value.trim()) || "Enter your name.",
            })}
          />
          {errors.name && (
            <p id="signup-name-error" className="mt-1 text-sm text-red-600">
              {errors.name.message}
            </p>
          )}
          <Input
            label="Email"
            placeholder="you@example.com"
            type="email"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "signup-email-error" : undefined}
            className={errors.email ? "border-red-500" : ""}
            {...register("email", {
              required: "Enter your email address.",
              validate: {
                matchPattern: (value) =>
                  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ||
                  "Enter a valid email address.",
              },
            })}
          />
          {errors.email && (
            <p id="signup-email-error" className="mt-1 text-sm text-red-600">
              {errors.email.message}
            </p>
          )}
          <Input
            label="Password"
            type="password"
            placeholder="Create a password"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "signup-password-error" : undefined}
            className={errors.password ? "border-red-500" : ""}
            {...register("password", {
              required: "Create a password.",
              minLength: {
                value: 8,
                message: "Use at least 8 characters for your password.",
              },
            })}
          />
          {errors.password && (
            <p id="signup-password-error" className="mt-1 text-sm text-red-600">
              {errors.password.message}
            </p>
          )}
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Creating account…" : "Create account"}
          </Button>
        </form>
      </section>
    </AuthSplitLayout>
  );
}

export default SignUp;
