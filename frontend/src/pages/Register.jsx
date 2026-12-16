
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
  ArrowRight,
  MoveLeft,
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
    label: "Email address",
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

      setSuccess("Your account is ready! Redirecting to login...");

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
    `w-full border bg-[#FBF8F3] py-3.5 pl-11 pr-4 text-sm text-[#38271E] placeholder-[#B4A08C] outline-none transition focus:ring-2 ${
      hasError
        ? "border-red-400 focus:ring-red-200"
        : "border-[#E3D5C6] focus:border-[#76543E] focus:ring-[#76543E]/10"
    }`;

  return (
    <main className="min-h-screen bg-[#F4EDE3] px-4 py-10 sm:px-8">
      <div className="mx-auto max-w-[1200px]">

        <div className="flex items-center justify-between border-b border-[#DFD0BF] pb-6">
          <Link
            to="/"
            className="font-serif text-2xl tracking-wide text-[#38271E] sm:text-3xl"
          >
            ShopSphere.
          </Link>

          <Link
            to="/"
            className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#76543E] transition hover:text-[#A58265]"
          >
            <MoveLeft className="h-4 w-4" />
            Back to shop
          </Link>
        </div>

        <div className="grid items-center gap-12 py-12 lg:grid-cols-2 lg:gap-20">

          <div className="hidden lg:block">
            <div className="relative overflow-hidden bg-[#E5D5C3]">
              <img
                src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=85"
                alt="ShopSphere shopping collection"
                className="h-[700px] w-full object-cover"
              />

              <div className="absolute inset-0 bg-[#38271E]/15" />

              <div className="absolute bottom-8 left-8 right-8 bg-[#F4EDE3]/95 p-7">
                <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#A58265]">
                  Welcome to ShopSphere
                </p>

                <h2 className="mt-3 font-serif text-4xl leading-tight text-[#38271E]">
                  A world of
                  <br />
                  beautiful <span className="italic text-[#A58265]">finds.</span>
                </h2>

                <p className="mt-3 text-sm leading-6 text-[#806B59]">
                  Create your account and discover products
                  you'll love having in your everyday life.
                </p>
              </div>
            </div>
          </div>

          <div className="mx-auto w-full max-w-md">

            <div className="mb-8 text-center lg:text-left">
              <div className="mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-[#E9DCCB] text-[#76543E] lg:mx-0">
                <ShoppingBag className="h-5 w-5" />
              </div>

              <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#A58265]">
                Become a member
              </p>

              <h1 className="mt-3 font-serif text-4xl text-[#38271E] sm:text-5xl">
                Join us.
              </h1>

              <p className="mt-4 text-sm leading-6 text-[#806B59]">
                Create your ShopSphere account and start
                discovering something special.
              </p>
            </div>

            <div className="border border-[#E5D9CC] bg-[#FFFCF8] p-6 shadow-[0_12px_40px_rgba(74,48,30,0.05)] sm:p-9">

              {serverError && (
                <div
                  role="alert"
                  className="mb-6 flex items-start gap-3 border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  {serverError}
                </div>
              )}

              {success && (
                <div
                  role="status"
                  className="mb-6 flex items-start gap-3 border border-green-200 bg-green-50 p-3 text-sm text-green-800"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  {success}
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-5">

                {FIELDS.map(
                  ({ name, label, icon: Icon, type, autoComplete, placeholder }) => (
                    <div key={name}>
                      <label
                        htmlFor={name}
                        className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-[#65452F]"
                      >
                        {label}
                      </label>

                      <div className="relative">
                        <Icon className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A58265]" />

                        <input
                          id={name}
                          name={name}
                          type={type}
                          autoComplete={autoComplete}
                          value={form[name]}
                          onChange={handleChange}
                          placeholder={placeholder}
                          aria-invalid={!!errors[name]}
                          aria-describedby={errors[name] ? `${name}-error` : undefined}
                          className={inputClass(errors[name])}
                        />
                      </div>

                      {errors[name] && (
                        <p
                          id={`${name}-error`}
                          className="mt-2 text-xs text-red-600"
                        >
                          {errors[name]}
                        </p>
                      )}
                    </div>
                  )
                )}

                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-[#65452F]"
                  >
                    Password
                  </label>

                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A58265]" />

                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={form.password}
                      onChange={handleChange}
                      placeholder="At least 8 characters"
                      aria-invalid={!!errors.password}
                      aria-describedby={errors.password ? "password-error" : undefined}
                      className={`${inputClass(errors.password)} pr-12`}
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[#A58265] transition hover:text-[#38271E]"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  {errors.password && (
                    <p
                      id="password-error"
                      className="mt-2 text-xs text-red-600"
                    >
                      {errors.password}
                    </p>
                  )}

                  <p className="mt-2 text-[11px] text-[#A18A74]">
                    Use at least 8 characters, including a letter and a number.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading || !!success}
                  className="group flex w-full items-center justify-center gap-3 bg-[#65452F] py-4 text-xs font-semibold uppercase tracking-[0.17em] text-white transition duration-300 hover:bg-[#38271E] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Creating account...
                    </>
                  ) : (
                    <>
                      Create account
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </>
                  )}
                </button>

              </form>

              <div className="mt-8 border-t border-[#E9DED2] pt-6 text-center">
                <p className="text-sm text-[#806B59]">
                  Already have an account?
                </p>

                <Link
                  to="/login"
                  className="mt-2 inline-block text-xs font-semibold uppercase tracking-[0.14em] text-[#65452F] underline decoration-[#C5A98D] underline-offset-4 transition hover:text-[#A58265]"
                >
                  Sign in
                </Link>
              </div>

            </div>

            <p className="mt-7 text-center text-[10px] tracking-[0.1em] text-[#A18A74]">
              A LITTLE SOMETHING SPECIAL, JUST FOR YOU
            </p>

          </div>
        </div>
      </div>
    </main>
  );
}
