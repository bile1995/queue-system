import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth";
import Brand from "./Brand";

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const link = ({ isActive }) =>
    "rounded-full px-4 py-2 text-sm font-semibold " +
    (isActive ? "bg-teal-700 text-white" : "text-slate-600 hover:bg-white");

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-slate-200 bg-white/80 print:hidden">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-6 py-3">
          <Link to="/">
            <Brand />
          </Link>
          <nav className="flex flex-wrap items-center gap-1">
            <NavLink to="/" end className={link}>
              Check ticket
            </NavLink>
            {user && (
              <NavLink to="/desk" className={link}>
                Desk
              </NavLink>
            )}
            {user && user.role === "admin" && (
              <NavLink to="/admin" className={link}>
                Admin
              </NavLink>
            )}
            {user ? (
              <button
                onClick={() => {
                  logout();
                  navigate("/");
                }}
                className="rounded-full px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-white"
              >
                Sign out ({user.name})
              </button>
            ) : (
              <NavLink to="/login" className={link}>
                Staff sign in
              </NavLink>
            )}
          </nav>
        </div>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="py-6 text-center text-sm text-slate-500 print:hidden">
        Queue system powered by CareQueue
      </footer>
    </div>
  );
}