import { useEffect, useMemo, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import LoadingSpinner from "../components/LoadingSpinner";
import api from "../lib/api";
import { Lesson } from "../types";
import { Link } from "react-router-dom";

export default function LessonsPage() {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [topic, setTopic] = useState<string>("");

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      setLoading(true);
      try {
        const params = topic ? { topic } : undefined;
        const res = await api.get<Lesson[]>("/lessons", { params });
        if (!cancelled) setLessons(res.data);
      } catch {
        if (!cancelled) setLessons([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [topic]);

  const topics = useMemo(() => {
    const t = new Set<string>();
    lessons.forEach((l) => l.topic && t.add(l.topic));
    return Array.from(t).sort();
  }, [lessons]);

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 py-10">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-extrabold">Lessons</h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Interactive learning modules on renewable energy, waste reduction, and everyday sustainability.
            </p>
          </div>
          <div className="min-w-[220px]">
            <label className="text-sm text-slate-700 dark:text-slate-200">Filter by topic</label>
            <select
              className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            >
              <option value="">All topics</option>
              {topics.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {loading ? (
            <div className="md:col-span-2">
              <LoadingSpinner text="Loading lessons..." />
            </div>
          ) : lessons.length === 0 ? (
            <div className="md:col-span-2 text-slate-600 dark:text-slate-300">No lessons found.</div>
          ) : (
            lessons.map((l) => (
              <Link
                key={l.id}
                to={`/lessons/${l.id}`}
                className="group rounded-2xl border border-slate-200 dark:border-slate-800 p-5 hover:shadow-soft transition"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      {l.topic ?? "General"}
                    </div>
                    <div className="mt-2 font-extrabold text-slate-900 dark:text-slate-50 group-hover:underline">
                      {l.title}
                    </div>
                    <div className="mt-2 text-sm text-slate-600 dark:text-slate-300 line-clamp-3">
                      {l.contentMarkdown.slice(0, 140)}
                      {l.contentMarkdown.length > 140 ? "..." : ""}
                    </div>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{l.level ?? ""}</div>
                </div>
              </Link>
            ))
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

