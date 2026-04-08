import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 py-10">
        <section className="flex flex-col gap-8 lg:flex-row lg:items-center">
          <div className="flex-1">
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
              Learn sustainable living.
              <span className="block text-emerald-600">Take action.</span>
            </h1>
            <p className="mt-4 text-slate-700 dark:text-slate-300 max-w-xl">
              SustainEd teaches renewable energy, waste reduction, and eco-friendly choices with interactive lessons,
              project ideas, and progress tracking.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/lessons"
                className="px-4 py-2 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 shadow-sm"
              >
                Explore Lessons
              </Link>
              <Link
                to="/projects"
                className="px-4 py-2 rounded-lg bg-slate-900 text-white font-semibold hover:bg-slate-800 dark:bg-slate-50 dark:text-slate-900 dark:hover:bg-slate-100 shadow-sm"
              >
                Start Projects
              </Link>
              <Link
                to="/resources"
                className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-50 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Resources
              </Link>
            </div>
          </div>

          <div className="flex-1">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-soft">
              <h2 className="font-bold text-slate-900 dark:text-slate-50">What you can do</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                  Interactive quizzes inside lessons
                </div>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                  Project ideas and progress tracking
                </div>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                  Admin updates content and resources
                </div>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800">
                  Engagement log for transparency
                </div>
              </div>
              <div className="mt-5 text-sm text-slate-600 dark:text-slate-300">
                Built with React + Vite for a fast, accessible learning experience.
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

