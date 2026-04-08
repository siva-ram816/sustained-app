import { useEffect, useMemo, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import LoadingSpinner from "../components/LoadingSpinner";
import api from "../lib/api";
import { Resource } from "../types";

export default function ResourcesPage() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [topic, setTopic] = useState<string>("");

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      setLoading(true);
      try {
        const res = await api.get<Resource[]>("/resources", { params: topic ? { topic } : undefined });
        if (cancelled) return;
        setResources(res.data);
      } catch {
        if (!cancelled) setResources([]);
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
    resources.forEach((r) => r.topic && t.add(r.topic));
    return Array.from(t).sort();
  }, [resources]);

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 py-10">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-extrabold">Resources</h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Trusted references to deepen your knowledge and guide real-world action.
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

        {loading ? (
          <div className="mt-8">
            <LoadingSpinner text="Loading resources..." />
          </div>
        ) : resources.length === 0 ? (
          <div className="mt-8 text-slate-600 dark:text-slate-300">No resources found.</div>
        ) : (
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {resources.map((r) => (
              <a
                key={r.id}
                href={r.url}
                target="_blank"
                rel="noreferrer"
                className="rounded-2xl border border-slate-200 dark:border-slate-800 p-5 hover:shadow-soft transition"
              >
                <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  {r.topic ?? "General"}
                </div>
                <div className="mt-2 font-extrabold text-slate-900 dark:text-slate-50">{r.title}</div>
                {r.description ? (
                  <div className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                    {r.description.length > 120 ? `${r.description.slice(0, 120)}...` : r.description}
                  </div>
                ) : null}
                <div className="mt-4 text-sm font-semibold text-slate-900 dark:text-slate-50">
                  Open link →
                </div>
              </a>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

