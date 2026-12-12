import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { login as authLogin } from "../store/authSlice";
import { Input, Button } from "./index";
import AuthSplitLayout from "./AuthSplitLayout";
import { useDispatch } from "react-redux";
import authService, { getAuthErrorMessage } from "../appwrite/auth";
import appwriteService from "../appwrite/config";
import { useForm } from "react-hook-form";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ shouldFocusError: true });
  const [error, setError] = useState("");

  const login = async (data) => {
    setError("");
    try {
      const session = await authService.login(data);
      if (!session) {
        throw new Error("Sign-in did not create a session.");
      }
      const userData = await authService.getCurrentUser();
      if (!userData) {
        throw new Error("Could not load your account after signing in.");
      }
      let profileCreated = false;
      try {
        ({ created: profileCreated } =
          await appwriteService.getOrCreateProfile(userData));
      } catch (profileError) {
        console.error("Could not initialize the author profile.", profileError);
        profileCreated = true;
      }
      dispatch(authLogin({ userData }));
      const from = location.state?.from;
      const destination = profileCreated
        ? "/profile/edit?onboarding=1"
        : from
          ? `${from.pathname || "/"}${from.search || ""}${from.hash || ""}`
          : "/";
      navigate(destination, { replace: true });
    } catch (loginError) {
      setError(getAuthErrorMessage(loginError, "login"));
    }
  };

  return (
    <AuthSplitLayout
      eyebrow="Logpost journal"
      title="Welcome back."
      description="Sign in to keep reading, writing, and sharing your stories."
    >
      <section className="relative w-full">
        <button
          type="button"
          onClick={() => navigate("/")}
          aria-label="Close sign in and return home"
          className="absolute right-0 top-0 flex h-9 w-9 items-center justify-center rounded-full text-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
        >
          <span aria-hidden="true">×</span>
        </button>

        <div className="mb-7 pr-12">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-700">
            Welcome back
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
            Sign in
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Continue to your Logpost account.
          </p>
        </div>

        <p className="mb-6 text-sm text-slate-600">
          New to Logpost?{" "}
          <Link
            to="/signup"
            className="font-semibold text-indigo-700 hover:text-indigo-900"
          >
            Create an account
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

        <form onSubmit={handleSubmit(login)} className="space-y-5">
          <Input
            label="Email"
            placeholder="you@example.com"
            type="email"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "login-email-error" : undefined}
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
            <p id="login-email-error" className="mt-1 text-sm text-red-600">
              {errors.email.message}
            </p>
          )}
          <Input
            label="Password"
            type="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? "login-password-error" : undefined}
            className={errors.password ? "border-red-500" : ""}
            {...register("password", { required: "Enter your password." })}
          />
          {errors.password && (
            <p id="login-password-error" className="mt-1 text-sm text-red-600">
              {errors.password.message}
            </p>
          )}
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Signing in…" : "Sign in"}
          </Button>
        </form>
      </section>
    </AuthSplitLayout>
  );
}

export default Login;
