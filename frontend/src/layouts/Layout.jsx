import { Outlet, NavLink, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { Car, Menu, X, LogOut, User2, LayoutDashboard, Sparkles } from "lucide-react";
import { useState } from "react";

export default function Layout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const links = [
    { to: "/", label: "Home", end: true },
    { to: "/recommend", label: "Get Recommendation" },
    { to: "/compare", label: "Compare" },
  ];
  if (user) links.push({ to: "/dashboard", label: "Dashboard" });
  if (user?.role === "admin") links.push({ to: "/admin", label: "Admin" });

  return (
    <div className="min-h-screen grid-bg">
      <header className="sticky top-0 z-50 glass">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent">
              <Car size={20} className="text-white" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight">
              AutoGenius <span className="text-accent">AI</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  `rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                    isActive ? "bg-white/10 text-white" : "text-slate-400 hover:text-white"
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            {user ? (
              <>
                <Link to="/profile" className="btn-ghost !px-3 !py-2" title={user.email}>
                  <User2 size={16} /> {user.name.split(" ")[0]}
                </Link>
                {user.role === "admin" && (
                  <Link to="/admin" className="btn-ghost !px-3 !py-2">
                    <LayoutDashboard size={16} />
                  </Link>
                )}
                <button onClick={logout} className="btn-ghost !px-3 !py-2" title="Logout">
                  <LogOut size={16} />
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-ghost">Login</Link>
                <Link to="/recommend" className="btn-primary">
                  <Sparkles size={16} /> Get Started
                </Link>
              </>
            )}
          </div>

          <button className="md:hidden text-slate-300" onClick={() => setOpen(!open)}>
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {open && (
          <div className="border-t border-white/10 px-4 py-3 md:hidden">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-2.5 text-sm text-slate-300 hover:bg-white/10">
                {l.label}
              </NavLink>
            ))}
            {user ? (
              <button onClick={logout} className="mt-2 w-full btn-ghost">Logout</button>
            ) : (
              <div className="mt-2 flex gap-2">
                <Link to="/login" className="btn-ghost flex-1">Login</Link>
                <Link to="/register" className="btn-primary flex-1">Register</Link>
              </div>
            )}
          </div>
        )}
      </header>

      <main>
        <Outlet />
      </main>

      <footer className="mt-16 border-t border-white/10 bg-navy-900/60">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-8 text-sm text-slate-500 sm:flex-row">
          <p>© 2024 AutoGenius AI — Smart Decisions. Better Drives.</p>
          <p>
            Specifications marked <span className="text-amber-400">estimated</span> are sample
            values for demonstration.
          </p>
        </div>
      </footer>
    </div>
  );
}
