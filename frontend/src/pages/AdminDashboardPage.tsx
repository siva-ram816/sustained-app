import { useEffect, useMemo, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../lib/api";
import LoadingSpinner from "../components/LoadingSpinner";
import { Resource, Lesson, Project } from "../types";
import { useAuth } from "../state/AuthContext";

type EngagementEvent = {
  id: string;
  eventType: string;
  createdAt: string;
  lessonId?: string | null;
  projectId?: string | null;
  eventData?: any;
  user: { id: string; email: string; name?: string | null };
};

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<"ENGAGEMENT" | "RESOURCES" | "LESSONS" | "PROJECTS">("ENGAGEMENT");

  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState<EngagementEvent[]>([]);

  const [resources, setResources] = useState<Resource[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);

  // Resource form
  const [rTitle, setRTitle] = useState("");
  const [rUrl, setRUrl] = useState("");
  const [rTopic, setRTopic] = useState("General");
  const [rDescription, setRDescription] = useState("");

  // Lesson form
  const [lTitle, setLTitle] = useState("");
  const [lSlug, setLSlug] = useState("");
  const [lTopic, setLTopic] = useState("Renewable Energy");
  const [lLevel, setLLevel] = useState("Beginner");
  const [lContent, setLContent] = useState("");
  const [lQuizJson, setLQuizJson] = useState(
    JSON.stringify(
      {
        questions: [
          {
            question: "What is a good first step for sustainable living?",
            options: ["Buy more", "Reduce, reuse, repair", "Ignore waste"],
            correctIndex: 1,
          },
        ],
      },
      null,
      2,
    ),
  );

  // Project form
  const [pTitle, setPTitle] = useState("");
  const [pTopic, setPTopic] = useState("Waste Reduction");
  const [pDesc, setPDesc] = useState("");
  const [pInstructions, setPInstructions] = useState("");

  const adminSummary = useMemo(() => {
    if (!user) return "";
    return `Signed in as ${user.email} (ADMIN)`;
  }, [user]);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      setLoading(true);
      try {
        const [ev, res, les, pro] = await Promise.all([
          api.get<{ events: EngagementEvent[] }>("/admin/engagement?limit=50"),
          api.get<Resource[]>("/admin/resources"),
          api.get<Lesson[]>("/admin/lessons"),
          api.get<Project[]>("/admin/projects"),
        ]);
        if (cancelled) return;
        setEvents(ev.data.events);
        setResources(res.data);
        setLessons(les.data);
        setProjects(pro.data);
      } catch {
        if (!cancelled) {
          setEvents([]);
          setResources([]);
          setLessons([]);
          setProjects([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, []);

  const refreshTab = async () => {
    if (!user) return;
    if (tab === "ENGAGEMENT") {
      const ev = await api.get<{ events: EngagementEvent[] }>("/admin/engagement?limit=50");
      setEvents(ev.data.events);
    } else if (tab === "RESOURCES") {
      const res = await api.get<Resource[]>("/admin/resources");
      setResources(res.data);
    } else if (tab === "LESSONS") {
      const les = await api.get<Lesson[]>("/admin/lessons");
      setLessons(les.data);
    } else if (tab === "PROJECTS") {
      const pro = await api.get<Project[]>("/admin/projects");
      setProjects(pro.data);
    }
  };

  const createResource = async () => {
    await api.post("/admin/resources", {
      title: rTitle,
      url: rUrl,
      topic: rTopic,
      description: rDescription || null,
    });
    setRTitle("");
    setRUrl("");
    setRDescription("");
    await refreshTab();
  };

  const createLesson = async () => {
    const parsed = JSON.parse(lQuizJson);
    await api.post("/admin/lessons", {
      title: lTitle,
      slug: lSlug || lTitle.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""),
      topic: lTopic,
      level: lLevel,
      contentMarkdown: lContent,
      quiz: parsed,
    });
    setLTitle("");
    setLSlug("");
    setLContent("");
    await refreshTab();
  };

  const createProject = async () => {
    await api.post("/admin/projects", {
      title: pTitle,
      topic: pTopic,
      descriptionMarkdown: pDesc,
      instructionsMarkdown: pInstructions,
    });
    setPTitle("");
    setPDesc("");
    setPInstructions("");
    await refreshTab();
  };

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 py-10">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-2xl font-extrabold">Admin Dashboard</h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{adminSummary}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              className={`px-3 py-2 rounded-lg text-sm font-semibold border transition ${
                tab === "ENGAGEMENT"
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-transparent border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-50 hover:bg-slate-50 dark:hover:bg-slate-800"
              }`}
              onClick={() => setTab("ENGAGEMENT")}
            >
              Engagement
            </button>
            <button
              className={`px-3 py-2 rounded-lg text-sm font-semibold border transition ${
                tab === "RESOURCES"
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-transparent border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-50 hover:bg-slate-50 dark:hover:bg-slate-800"
              }`}
              onClick={() => setTab("RESOURCES")}
            >
              Resources
            </button>
            <button
              className={`px-3 py-2 rounded-lg text-sm font-semibold border transition ${
                tab === "LESSONS"
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-transparent border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-50 hover:bg-slate-50 dark:hover:bg-slate-800"
              }`}
              onClick={() => setTab("LESSONS")}
            >
              Lessons
            </button>
            <button
              className={`px-3 py-2 rounded-lg text-sm font-semibold border transition ${
                tab === "PROJECTS"
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-transparent border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-50 hover:bg-slate-50 dark:hover:bg-slate-800"
              }`}
              onClick={() => setTab("PROJECTS")}
            >
              Projects
            </button>
          </div>
        </div>

        {loading ? (
          <div className="mt-8">
            <LoadingSpinner text="Loading admin data..." />
          </div>
        ) : tab === "ENGAGEMENT" ? (
          <div className="mt-8 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="font-bold">Recent engagement</div>
              <button
                type="button"
                onClick={refreshTab}
                className="text-sm font-semibold border rounded-lg px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Refresh
              </button>
            </div>
            <div className="overflow-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 dark:bg-slate-900/40">
                  <tr className="text-left">
                    <th className="p-3">When</th>
                    <th className="p-3">User</th>
                    <th className="p-3">Event</th>
                    <th className="p-3">Lesson</th>
                    <th className="p-3">Project</th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((ev) => (
                    <tr key={ev.id} className="border-t border-slate-200 dark:border-slate-800">
                      <td className="p-3">{new Date(ev.createdAt).toLocaleString()}</td>
                      <td className="p-3">
                        <div className="font-semibold">{ev.user.email}</div>
                        <div className="text-xs text-slate-600 dark:text-slate-300">{ev.user.id}</div>
                      </td>
                      <td className="p-3 font-semibold">{ev.eventType}</td>
                      <td className="p-3 text-xs text-slate-600 dark:text-slate-300">{ev.lessonId ?? "-"}</td>
                      <td className="p-3 text-xs text-slate-600 dark:text-slate-300">{ev.projectId ?? "-"}</td>
                    </tr>
                  ))}
                  {events.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-5 text-slate-600 dark:text-slate-300">
                        No engagement events yet.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>
        ) : tab === "RESOURCES" ? (
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
              <div className="font-bold">Add resource</div>
              <div className="mt-4 space-y-3">
                <input
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent p-2 text-sm"
                  placeholder="Title"
                  value={rTitle}
                  onChange={(e) => setRTitle(e.target.value)}
                />
                <input
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent p-2 text-sm"
                  placeholder="URL"
                  value={rUrl}
                  onChange={(e) => setRUrl(e.target.value)}
                />
                <input
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent p-2 text-sm"
                  placeholder="Topic (e.g., Waste Reduction)"
                  value={rTopic}
                  onChange={(e) => setRTopic(e.target.value)}
                />
                <textarea
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent p-2 text-sm"
                  placeholder="Short description"
                  value={rDescription}
                  onChange={(e) => setRDescription(e.target.value)}
                  rows={3}
                />
                <button
                  type="button"
                  onClick={createResource}
                  className="w-full rounded-lg bg-emerald-600 text-white font-semibold py-2 hover:bg-emerald-700"
                >
                  Create resource
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
              <div className="flex items-center justify-between">
                <div className="font-bold">Existing resources</div>
                <button
                  type="button"
                  onClick={refreshTab}
                  className="text-sm font-semibold border rounded-lg px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Refresh
                </button>
              </div>
              <div className="mt-4 space-y-3">
                {resources.map((r) => (
                  <a
                    key={r.id}
                    href={r.url}
                    target="_blank"
                    rel="noreferrer"
                    className="block rounded-xl border border-slate-200 dark:border-slate-800 p-4 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">{r.topic ?? "General"}</div>
                    <div className="font-extrabold">{r.title}</div>
                    <div className="text-xs text-slate-600 dark:text-slate-300 break-all">{r.url}</div>
                  </a>
                ))}
                {resources.length === 0 ? (
                  <div className="text-slate-600 dark:text-slate-300">No resources.</div>
                ) : null}
              </div>
            </div>
          </div>
        ) : tab === "LESSONS" ? (
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
              <div className="font-bold">Add lesson</div>
              <div className="mt-4 space-y-3">
                <input
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent p-2 text-sm"
                  placeholder="Title"
                  value={lTitle}
                  onChange={(e) => setLTitle(e.target.value)}
                />
                <input
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent p-2 text-sm"
                  placeholder="Slug (optional, auto-generated if empty)"
                  value={lSlug}
                  onChange={(e) => setLSlug(e.target.value)}
                />
                <input
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent p-2 text-sm"
                  placeholder="Topic"
                  value={lTopic}
                  onChange={(e) => setLTopic(e.target.value)}
                />
                <input
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent p-2 text-sm"
                  placeholder="Level (Beginner/Intermediate/Advanced)"
                  value={lLevel}
                  onChange={(e) => setLLevel(e.target.value)}
                />
                <textarea
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent p-2 text-sm"
                  placeholder="Lesson content in Markdown"
                  value={lContent}
                  onChange={(e) => setLContent(e.target.value)}
                  rows={6}
                />
                <textarea
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent p-2 text-sm"
                  value={lQuizJson}
                  onChange={(e) => setLQuizJson(e.target.value)}
                  rows={6}
                />
                <button
                  type="button"
                  onClick={createLesson}
                  className="w-full rounded-lg bg-emerald-600 text-white font-semibold py-2 hover:bg-emerald-700"
                >
                  Create lesson
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
              <div className="flex items-center justify-between">
                <div className="font-bold">Existing lessons</div>
                <button
                  type="button"
                  onClick={refreshTab}
                  className="text-sm font-semibold border rounded-lg px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Refresh
                </button>
              </div>
              <div className="mt-4 space-y-3">
                {lessons.map((l) => (
                  <div
                    key={l.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 p-4"
                  >
                    <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      {l.topic ?? "General"} {l.level ? `• ${l.level}` : ""}
                    </div>
                    <div className="font-extrabold">{l.title}</div>
                    <div className="text-xs text-slate-600 dark:text-slate-300 break-all">{l.slug}</div>
                  </div>
                ))}
                {lessons.length === 0 ? (
                  <div className="text-slate-600 dark:text-slate-300">No lessons.</div>
                ) : null}
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
              <div className="font-bold">Add project</div>
              <div className="mt-4 space-y-3">
                <input
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent p-2 text-sm"
                  placeholder="Title"
                  value={pTitle}
                  onChange={(e) => setPTitle(e.target.value)}
                />
                <input
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent p-2 text-sm"
                  placeholder="Topic"
                  value={pTopic}
                  onChange={(e) => setPTopic(e.target.value)}
                />
                <textarea
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent p-2 text-sm"
                  placeholder="Description (Markdown ok)"
                  value={pDesc}
                  onChange={(e) => setPDesc(e.target.value)}
                  rows={4}
                />
                <textarea
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent p-2 text-sm"
                  placeholder="Instructions (Markdown ok)"
                  value={pInstructions}
                  onChange={(e) => setPInstructions(e.target.value)}
                  rows={6}
                />
                <button
                  type="button"
                  onClick={createProject}
                  className="w-full rounded-lg bg-slate-900 text-white font-semibold py-2 hover:bg-slate-800"
                >
                  Create project
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
              <div className="flex items-center justify-between">
                <div className="font-bold">Existing projects</div>
                <button
                  type="button"
                  onClick={refreshTab}
                  className="text-sm font-semibold border rounded-lg px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Refresh
                </button>
              </div>
              <div className="mt-4 space-y-3">
                {projects.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 p-4"
                  >
                    <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">{p.topic ?? "General"}</div>
                    <div className="font-extrabold">{p.title}</div>
                    <div className="text-xs text-slate-600 dark:text-slate-300">{p.id}</div>
                  </div>
                ))}
                {projects.length === 0 ? (
                  <div className="text-slate-600 dark:text-slate-300">No projects.</div>
                ) : null}
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

