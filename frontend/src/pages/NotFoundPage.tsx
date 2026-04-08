import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 py-12">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center">
          <div className="text-2xl font-extrabold">Page not found</div>
          <div className="text-sm text-slate-600 dark:text-slate-300 mt-2">
            The page you’re looking for doesn’t exist.
          </div>
          <div className="mt-6">
            <Link
              to="/"
              className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
            >
              Go home
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

