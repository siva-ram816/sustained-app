import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../state/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur border-b border-slate-200 dark:bg-slate-950/70 dark:border-slate-800">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/" className="font-bold tracking-tight text-slate-900 dark:text-slate-50">
            SustainEd
          </Link>
          <nav className="hidden sm:flex items-center gap-4 text-sm">
            <NavLink
              to="/lessons"
              className={({ isActive }) =>
                isActive
                  ? "text-slate-900 dark:text-slate-50 font-semibold"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-50"
              }
            >
              Lessons
            </NavLink>
            <NavLink
              to="/projects"
              className={({ isActive }) =>
                isActive
                  ? "text-slate-900 dark:text-slate-50 font-semibold"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-50"
              }
            >
              Projects
            </NavLink>
            <NavLink
              to="/resources"
              className={({ isActive }) =>
                isActive
                  ? "text-slate-900 dark:text-slate-50 font-semibold"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-50"
              }
            >
              Resources
            </NavLink>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <span className="text-xs text-slate-600 dark:text-slate-300 hidden md:inline">
                {user.name ? user.name : user.email}
              </span>
              {user.role === "ADMIN" && (
                <Link
                  to="/admin"
                  className="text-sm font-semibold text-slate-900 dark:text-slate-50 hover:underline"
                >
                  Admin
                </Link>
              )}
              <button
                type="button"
                onClick={logout}
                className="text-sm font-semibold text-slate-900 dark:text-slate-50 hover:underline"
              >
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="text-sm font-semibold hover:underline">
              Login
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

