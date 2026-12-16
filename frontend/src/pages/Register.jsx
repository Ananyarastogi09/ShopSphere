
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  AtSign,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShoppingBag,
  User,
} from "lucide-react";
import api from "../services/api";
import { getErrorMessage } from "../utils/helpers";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_RE = /^[a-zA-Z0-9_]+$/;

const FIELDS = [
  {
    name: "username",
    label: "Username",
    icon: AtSign,
    type: "text",
    autoComplete: "username",
    placeholder: "johndoe",
  },
  {
    name: "fullName",
    label: "Full name",
    icon: User,
    type: "text",
    autoComplete: "name",
    placeholder: "John Doe",
  },
  {
    name: "email",
    label: "Email",
    icon: Mail,
    type: "email",
    autoComplete: "email",
    placeholder: "you@example.com",
  },
];

export default function Register() {
  const navigate = useNavigate();
  const timerRef = useRef(null);
  const submittingRef = useRef(false);

  const [form, setForm] = useState({
    username: "",
    fullName: "",
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    return () => clearTimeout(timerRef.current);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((f) => ({ ...f, [name]: value }));
    setErrors((er) => ({ ...er, [name]: "" }));
    setServerError("");
  };

  const validate = () => {
    const next = {};
    const username = form.username.trim();
    const fullName = form.fullName.trim();
    const email = form.email.trim();

    if (!username) {
      next.username = "Username is required.";
    } else if (username.length < 3) {
      next.username = "Username must be at least 3 characters.";
    } else if (!USERNAME_RE.test(username)) {
      next.username = "Use letters, numbers and underscores only.";
    }

    if (!fullName) {
      next.fullName = "Full name is required.";
    } else if (fullName.length < 2) {
      next.fullName = "Enter your full name.";
    }

    if (!email) {
      next.email = "Email is required.";
    } else if (!EMAIL_RE.test(email)) {
      next.email = "Enter a valid email address.";
    }

    if (!form.password) {
      next.password = "Password is required.";
    } else if (form.password.length < 8) {
      next.password = "Password must be at least 8 characters.";
    } else if (
      !/[A-Za-z]/.test(form.password) ||
      !/\d/.test(form.password)
    ) {
      next.password = "Include at least one letter and one number.";
    }

    setErrors(next);

    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submittingRef.current || success || !validate()) return;

    submittingRef.current = true;
    setLoading(true);
    setServerError("");

    try {
      await api.post("/auth/register", {
        username: form.username.trim(),
        fullname: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });

      setSuccess("Account created! Redirecting to login…");

      timerRef.current = setTimeout(() => {
        navigate("/login", { replace: true });
      }, 1200);
    } catch (err) {
      setServerError(getErrorMessage(err, "Registration failed."));
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  };

  const inputClass = (hasError) =>
    `w-full rounded-xl border bg-slate-900/70 py-3 pl-11 pr-4 text-white placeholder-slate-500 outline-none transition focus:ring-2 ${
      hasError
        ? "border-red-500/60 focus:ring-red-500/30"
        : "border-white/10 focus:border-cyan-400/60 focus:ring-cyan-400/20"
    }`;

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4 py-12">
      <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-[700px] -translate-x-1/2 rounded-full bg-blue-600/20 blur-[120px]" />

      <div className="relative w-full max-w-md">
        <Link
          to="/"
          className="mb-8 flex items-center justify-center gap-2 text-2xl font-bold text-white"
        >
          <ShoppingBag className="h-7 w-7 text-cyan-400" />
          ShopSphere
        </Link>

        <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-8 shadow-2xl backdrop-blur">
          <h1 className="text-2xl font-bold text-white">
            Create your account
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Join ShopSphere in under a minute.
          </p>

          {serverError && (
            <div
              role="alert"
              className="mt-6 flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {serverError}
            </div>
          )}

          {success && (
            <div
              role="status"
              className="mt-6 flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            {FIELDS.map(
              ({ name, label, icon: Icon, type, autoComplete, placeholder }) => (
                <div key={name}>
                  <label
                    htmlFor={name}
                    className="mb-1.5 block text-sm font-medium text-slate-300"
                  >
                    {label}
                  </label>

                  <div className="relative">
                    <Icon className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />

                    <input
                      id={name}
                      name={name}
                      type={type}
                      autoComplete={autoComplete}
                      value={form[name]}
                      onChange={handleChange}
                      placeholder={placeholder}
                      className={inputClass(errors[name])}
                    />
                  </div>

                  {errors[name] && (
                    <p className="mt-1.5 text-xs text-red-400">
                      {errors[name]}
                    </p>
                  )}
                </div>
              )
            )}

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-medium text-slate-300"
              >
                Password
              </label>

              <div className="relative">
                <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />

                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="At least 8 characters"
                  className={`${inputClass(errors.password)} pr-12`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-cyan-300"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>

              {errors.password && (
                <p className="mt-1.5 text-xs text-red-400">
                  {errors.password}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || !!success}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 py-3 font-semibold text-white transition hover:from-cyan-400 hover:to-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? "Creating account…" : "Create account"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-400">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-medium text-cyan-400 hover:text-cyan-300"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
