import { useEffect, useMemo, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import LoadingSpinner from "../components/LoadingSpinner";
import api from "../lib/api";
import { useAuth } from "../state/AuthContext";
import { Project } from "../types";

type ProjectStatus = "NOT_STARTED" | "IN_PROGRESS" | "SUBMITTED" | "COMPLETED";

type ProjectProgress = {
  projectId: string;
  status: ProjectStatus;
  notes?: string | null;
  completionProofUrl?: string | null;
};

export default function ProjectsPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState<ProjectProgress[]>([]);
  const [notesByProject, setNotesByProject] = useState<Record<string, string>>({});
  const [proofByProject, setProofByProject] = useState<Record<string, string>>({});

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      setLoading(true);
      try {
        const res = await api.get<Project[]>("/projects");
        if (cancelled) return;
        setProjects(res.data);

        if (user?.id) {
          const me = await api.get<{ projects: ProjectProgress[] }>("/me/progress");
          if (cancelled) return;
          setProgress(me.data.projects);
          const map = new Map(me.data.projects.map((p) => [p.projectId, p]));
          const notes: Record<string, string> = {};
          const proof: Record<string, string> = {};
          projects.forEach((p) => {
            const pg = map.get(p.id);
            notes[p.id] = pg?.notes ?? "";
            proof[p.id] = pg?.completionProofUrl ?? "";
          });
          setNotesByProject(notes);
          setProofByProject(proof);
        }
      } catch {
        if (!cancelled) setProjects([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const progressMap = useMemo(() => new Map(progress.map((p) => [p.projectId, p])), [progress]);

  const refreshProgress = async () => {
    if (!user?.id) return;
    const me = await api.get<{ projects: ProjectProgress[] }>("/me/progress");
    setProgress(me.data.projects);
    const nextNotes: Record<string, string> = { ...notesByProject };
    const nextProof: Record<string, string> = { ...proofByProject };
    me.data.projects.forEach((pg) => {
      nextNotes[pg.projectId] = pg.notes ?? "";
      nextProof[pg.projectId] = pg.completionProofUrl ?? "";
    });
    setNotesByProject(nextNotes);
    setProofByProject(nextProof);
  };

  const startProject = async (projectId: string) => {
    await api.post(`/projects/${projectId}/start`);
    await refreshProgress();
  };

  const submitProject = async (projectId: string) => {
    const notes = notesByProject[projectId] ?? "";
    const completionProofUrl = proofByProject[projectId] ?? "";
    await api.post(`/projects/${projectId}/submit`, { notes, completionProofUrl });
    await refreshProgress();
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 py-10">
        <div>
          <h1 className="text-2xl font-extrabold">Projects</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Apply what you learn with practical, trackable sustainability challenges.
          </p>
        </div>

        {loading ? (
          <div className="mt-8">
            <LoadingSpinner text="Loading projects..." />
          </div>
        ) : projects.length === 0 ? (
          <div className="mt-8 text-slate-600 dark:text-slate-300">No projects found.</div>
        ) : (
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {projects.map((p) => {
              const pg = progressMap.get(p.id);
              const status: ProjectStatus = pg?.status ?? "NOT_STARTED";

              return (
                <div key={p.id} className="rounded-2xl border border-slate-200 dark:border-slate-800 p-5 bg-white dark:bg-slate-900/40">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        {p.topic ?? "General"}
                      </div>
                      <div className="mt-2 font-extrabold text-slate-900 dark:text-slate-50">{p.title}</div>
                    </div>
                    <div className="text-xs font-semibold px-2 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                      {status.replace("_", " ")}
                    </div>
                  </div>

                  <div className="mt-3 text-sm text-slate-600 dark:text-slate-300 line-clamp-4">
                    {p.descriptionMarkdown}
                  </div>

                  {status === "NOT_STARTED" ? (
                    <button
                      type="button"
                      onClick={() => {
                        if (!user) return;
                        startProject(p.id);
                      }}
                      disabled={!user}
                      className="mt-4 w-full rounded-lg bg-emerald-600 text-white font-semibold py-2 hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {user ? "Start project" : "Login to start"}
                    </button>
                  ) : status === "IN_PROGRESS" || status === "SUBMITTED" ? (
                    <div className="mt-4 space-y-3">
                      <label className="block text-sm font-semibold text-slate-900 dark:text-slate-50">
                        Notes / progress
                        <textarea
                          className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent p-2 text-sm"
                          value={notesByProject[p.id] ?? ""}
                          onChange={(e) => setNotesByProject((prev) => ({ ...prev, [p.id]: e.target.value }))}
                          rows={3}
                          placeholder="Write what you did and what you learned..."
                        />
                      </label>
                      <label className="block text-sm font-semibold text-slate-900 dark:text-slate-50">
                        Proof (URL)
                        <input
                          className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent p-2 text-sm"
                          value={proofByProject[p.id] ?? ""}
                          onChange={(e) => setProofByProject((prev) => ({ ...prev, [p.id]: e.target.value }))}
                          placeholder="https://..."
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => submitProject(p.id)}
                        disabled={!user}
                        className="w-full rounded-lg bg-slate-900 text-white font-semibold py-2 hover:bg-slate-800 disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        Submit
                      </button>
                    </div>
                  ) : (
                    <div className="mt-4 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                      Completed. Great work!
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

