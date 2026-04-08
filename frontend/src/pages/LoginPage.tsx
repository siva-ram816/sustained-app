import { useMemo, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../lib/api";
import { useAuth } from "../state/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const [mode, setMode] = useState<"LOGIN" | "REGISTER">("LOGIN");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>("");

  const title = useMemo(() => (mode === "LOGIN" ? "Login" : "Create account"), [mode]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const payload = { email, password, ...(mode === "REGISTER" ? { name } : {}) };
      const res = mode === "LOGIN"
        ? await api.post<{ token: string }>("/auth/login", payload)
        : await api.post<{ token: string }>("/auth/register", payload);
      login(res.data.token);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? "Request failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      <Navbar />
      <main className="max-w-lg mx-auto px-4 py-12">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-soft">
          <h1 className="text-2xl font-extrabold">{title}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            {mode === "LOGIN"
              ? "Welcome back. Track your progress and complete quizzes."
              : "Join SustainEd to start projects and save quiz progress."}
          </p>

          <div className="mt-6 flex gap-2">
            <button
              type="button"
              onClick={() => setMode("LOGIN")}
              className={`px-3 py-2 rounded-lg text-sm font-semibold border transition ${
                mode === "LOGIN"
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-transparent border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-50 hover:bg-slate-50 dark:hover:bg-slate-800"
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => setMode("REGISTER")}
              className={`px-3 py-2 rounded-lg text-sm font-semibold border transition ${
                mode === "REGISTER"
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-transparent border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-50 hover:bg-slate-50 dark:hover:bg-slate-800"
              }`}
            >
              Register
            </button>
          </div>

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            {mode === "REGISTER" ? (
              <div>
                <label className="text-sm font-semibold text-slate-900 dark:text-slate-50">Name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent p-2 text-sm"
                  placeholder="Your name"
                  autoComplete="name"
                />
              </div>
            ) : null}

            <div>
              <label className="text-sm font-semibold text-slate-900 dark:text-slate-50">Email</label>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent p-2 text-sm"
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </div>

            <div>
              <label className="text-sm font-semibold text-slate-900 dark:text-slate-50">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent p-2 text-sm"
                placeholder="••••••••"
                autoComplete={mode === "LOGIN" ? "current-password" : "new-password"}
                required
              />
            </div>

            {error ? <div className="text-sm text-red-700 font-semibold">{error}</div> : null}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-emerald-600 text-white font-semibold py-2 hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {submitting ? "Please wait..." : mode === "LOGIN" ? "Login" : "Create account"}
            </button>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}

