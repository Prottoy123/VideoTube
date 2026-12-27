import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthShell } from "../components/auth/AuthShell";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { PasswordInput } from "../components/ui/PasswordInput";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { APP_ROUTES } from "../utils/constants";
import { getApiErrorMessage } from "../utils/validators";

function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const from = location.state?.from;
  const redirectTo = from
    ? `${from.pathname || APP_ROUTES.HOME}${from.search || ""}`
    : APP_ROUTES.HOME;

  function validateForm() {
    const errors = {};
    if (!identifier.trim()) {
      errors.identifier = "Username or email is required.";
    }
    if (!password) {
      errors.password = "Password is required.";
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError("");

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await login({
        identifier: identifier.trim(),
        password,
      });
      toast.success("Signed in successfully");
      navigate(redirectTo, { replace: true });
    } catch (error) {
      const message = getApiErrorMessage(
        error,
        "Invalid credentials. Please try again."
      );
      setSubmitError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to upload videos, subscribe, and manage playlists."
      error={submitError}
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link
            to={APP_ROUTES.REGISTER}
            state={location.state}
            className="font-medium text-[var(--accent-text)] transition-opacity hover:opacity-80"
          >
            Create one
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          label="Username or Email"
          name="identifier"
          type="text"
          autoComplete="username"
          placeholder="you@example.com or username"
          value={identifier}
          error={fieldErrors.identifier}
          onChange={(event) => {
            setIdentifier(event.target.value);
            if (fieldErrors.identifier) {
              setFieldErrors((prev) => ({ ...prev, identifier: "" }));
            }
          }}
        />

        <PasswordInput
          label="Password"
          name="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          error={fieldErrors.password}
          onChange={(event) => {
            setPassword(event.target.value);
            if (fieldErrors.password) {
              setFieldErrors((prev) => ({ ...prev, password: "" }));
            }
          }}
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={isSubmitting}
          className="mt-2 w-full"
        >
          {isSubmitting ? "Signing in..." : "Sign in"}
        </Button>
      </form>
    </AuthShell>
  );
}

export default Login;
