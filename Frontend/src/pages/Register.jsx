import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Camera, ImagePlus, Upload, X } from "lucide-react";
import { AuthShell } from "../components/auth/AuthShell";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { PasswordInput } from "../components/ui/PasswordInput";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { APP_ROUTES, UPLOAD_LIMITS } from "../utils/constants";
import { formatFileSize } from "../utils/formatters";
import {
  getApiErrorMessage,
  isValidEmail,
  isValidUsername,
  validateImageFile,
} from "../utils/validators";

const ACCEPTED_IMAGES = UPLOAD_LIMITS.ACCEPTED_IMAGE_TYPES.join(",");

function Register() {
  const { register, login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [values, setValues] = useState({
    fullName: "",
    username: "",
    email: "",
    password: "",
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const avatarInputRef = useRef(null);
  const coverInputRef = useRef(null);
  const previewUrlsRef = useRef({ avatar: "", cover: "" });

  useEffect(() => {
    previewUrlsRef.current = { avatar: avatarPreview, cover: coverPreview };
  }, [avatarPreview, coverPreview]);

  useEffect(() => {
    return () => {
      if (previewUrlsRef.current.avatar) {
        URL.revokeObjectURL(previewUrlsRef.current.avatar);
      }
      if (previewUrlsRef.current.cover) {
        URL.revokeObjectURL(previewUrlsRef.current.cover);
      }
    };
  }, []);

  const from = location.state?.from;
  const redirectTo = from
    ? `${from.pathname || APP_ROUTES.HOME}${from.search || ""}`
    : APP_ROUTES.HOME;

  function handleFieldChange(field) {
    return (event) => {
      const nextValue = event.target.value;
      setValues((prev) => ({ ...prev, [field]: nextValue }));
      if (fieldErrors[field]) {
        setFieldErrors((prev) => ({ ...prev, [field]: "" }));
      }
    };
  }

  function handleAvatarChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const fileError = validateImageFile(file);
    if (fileError) {
      setFieldErrors((prev) => ({ ...prev, avatar: fileError }));
      event.target.value = "";
      return;
    }

    if (avatarPreview) {
      URL.revokeObjectURL(avatarPreview);
    }
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
    setFieldErrors((prev) => ({ ...prev, avatar: "" }));
  }

  function handleCoverChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const fileError = validateImageFile(file);
    if (fileError) {
      setFieldErrors((prev) => ({ ...prev, coverImage: fileError }));
      event.target.value = "";
      return;
    }

    if (coverPreview) {
      URL.revokeObjectURL(coverPreview);
    }
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
    setFieldErrors((prev) => ({ ...prev, coverImage: "" }));
  }

  function handleClearCover() {
    if (coverPreview) {
      URL.revokeObjectURL(coverPreview);
    }
    setCoverFile(null);
    setCoverPreview("");
    if (coverInputRef.current) {
      coverInputRef.current.value = "";
    }
    setFieldErrors((prev) => ({ ...prev, coverImage: "" }));
  }

  function validateForm() {
    const errors = {};

    if (!values.fullName.trim()) {
      errors.fullName = "Full name is required.";
    }

    if (!values.username.trim()) {
      errors.username = "Username is required.";
    } else if (!isValidUsername(values.username)) {
      errors.username =
        "Username must be 3-30 characters (letters, numbers, or underscores).";
    }

    if (!values.email.trim()) {
      errors.email = "Email is required.";
    } else if (!isValidEmail(values.email)) {
      errors.email = "Please enter a valid email address.";
    }

    if (!values.password) {
      errors.password = "Password is required.";
    } else if (values.password.length < 6) {
      errors.password = "Password must be at least 6 characters.";
    }

    const avatarError = validateImageFile(avatarFile);
    if (avatarError) {
      errors.avatar = avatarError;
    }

    if (coverFile) {
      const coverError = validateImageFile(coverFile);
      if (coverError) {
        errors.coverImage = coverError;
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError("");

    if (!validateForm()) {
      toast.error("Please fix the highlighted fields before continuing.");
      return;
    }

    const normalizedEmail = values.email.trim().toLowerCase();
    const formData = new FormData();
    formData.append("fullName", values.fullName.trim());
    formData.append("username", values.username.trim().toLowerCase());
    formData.append("email", normalizedEmail);
    formData.append("password", values.password);
    formData.append("avatar", avatarFile);
    if (coverFile) {
      formData.append("coverImage", coverFile);
    }

    setIsSubmitting(true);
    try {
      await register(formData);
    } catch (error) {
      const message = getApiErrorMessage(
        error,
        "Failed to create account. Please try again."
      );
      setSubmitError(message);
      toast.error(message);
      setIsSubmitting(false);
      return;
    }

    try {
      await login({
        email: normalizedEmail,
        password: values.password,
      });
      toast.success("Account created! Welcome to VideoTube.");
      navigate(redirectTo, { replace: true });
    } catch {
      toast.success("Account created! Please sign in.");
      navigate(APP_ROUTES.LOGIN, { replace: true, state: location.state });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Join VideoTube to upload videos, comment, and build playlists."
      error={submitError}
      maxWidthClass="max-w-lg"
      footer={
        <>
          Already have an account?{" "}
          <Link
            to={APP_ROUTES.LOGIN}
            state={location.state}
            className="font-medium text-[var(--accent-text)] transition-opacity hover:opacity-80"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[var(--text-primary)]">
              Channel Cover{" "}
              <span className="text-xs font-normal text-[var(--text-muted)]">
                (Optional)
              </span>
            </span>
            {coverFile && (
              <button
                type="button"
                onClick={handleClearCover}
                className="inline-flex cursor-pointer items-center gap-1 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-3.5 w-3.5" />
                Remove
              </button>
            )}
          </div>

          <div className="relative overflow-hidden rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface-2)]">
            {coverPreview ? (
              <img
                src={coverPreview}
                alt="Cover preview"
                className="h-28 w-full object-cover"
              />
            ) : (
              <button
                type="button"
                onClick={() => coverInputRef.current?.click()}
                className="flex h-24 w-full cursor-pointer flex-col items-center justify-center gap-1 text-xs text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
              >
                <ImagePlus className="h-5 w-5" />
                <span>Add a cover banner (max {UPLOAD_LIMITS.MAX_IMAGE_MB} MB)</span>
              </button>
            )}
            {coverPreview && (
              <button
                type="button"
                onClick={() => coverInputRef.current?.click()}
                className="absolute right-2.5 bottom-2.5 cursor-pointer rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] shadow-xs hover:bg-[var(--bg-muted)]"
              >
                Change banner
              </button>
            )}
            <input
              ref={coverInputRef}
              type="file"
              accept={ACCEPTED_IMAGES}
              onChange={handleCoverChange}
              className="hidden"
            />
          </div>
          {fieldErrors.coverImage && (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              {fieldErrors.coverImage}
            </p>
          )}
        </div>

        <div className="flex items-center gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] p-3.5">
          <button
            type="button"
            onClick={() => avatarInputRef.current?.click()}
            aria-label="Choose avatar image"
            className="relative flex h-16 w-16 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-muted)] shadow-2xs transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-text)]"
          >
            {avatarPreview ? (
              <img
                src={avatarPreview}
                alt="Avatar preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <Camera className="h-6 w-6" />
            )}
          </button>

          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-[var(--text-primary)]">
              Profile Avatar <span className="text-rose-500 dark:text-rose-400">*</span>
            </p>
            <p className="truncate text-xs text-[var(--text-muted)]">
              {avatarFile
                ? `${avatarFile.name} (${formatFileSize(avatarFile.size)})`
                : `Required image up to ${UPLOAD_LIMITS.MAX_IMAGE_MB} MB`}
            </p>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="mt-2"
              onClick={() => avatarInputRef.current?.click()}
            >
              <Upload className="h-3.5 w-3.5" />
              {avatarFile ? "Change avatar" : "Upload avatar"}
            </Button>
            <input
              ref={avatarInputRef}
              type="file"
              accept={ACCEPTED_IMAGES}
              onChange={handleAvatarChange}
              className="hidden"
            />
            {fieldErrors.avatar && (
              <p className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                {fieldErrors.avatar}
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Full Name"
            name="fullName"
            type="text"
            autoComplete="name"
            placeholder="Alex Rivera"
            value={values.fullName}
            error={fieldErrors.fullName}
            onChange={handleFieldChange("fullName")}
          />

          <Input
            label="Username"
            name="username"
            type="text"
            autoComplete="username"
            placeholder="alex_rivera"
            value={values.username}
            error={fieldErrors.username}
            onChange={handleFieldChange("username")}
          />
        </div>

        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="alex@example.com"
          value={values.email}
          error={fieldErrors.email}
          onChange={handleFieldChange("email")}
        />

        <PasswordInput
          label="Password"
          name="password"
          autoComplete="new-password"
          placeholder="Create a strong password"
          helperText="At least 6 characters"
          value={values.password}
          error={fieldErrors.password}
          onChange={handleFieldChange("password")}
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={isSubmitting}
          className="mt-2 w-full"
        >
          {isSubmitting ? "Creating account..." : "Create account"}
        </Button>
      </form>
    </AuthShell>
  );
}

export default Register;
