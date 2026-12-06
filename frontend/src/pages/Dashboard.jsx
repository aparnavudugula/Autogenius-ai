import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Car, Heart, History, Sparkles, ArrowRight, Brain } from "lucide-react";
import api, { fmtPrice, getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import Spinner from "../components/Spinner.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { PERFORMANCE_IMAGE, FALLBACK_IMAGE } from "../services/images";

function StatCard({ icon, label, value, delay }) {
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
      className="card p-5">
      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/15 text-accent">{icon}</span>
      <p className="mt-3 font-display text-2xl font-extrabold">{value}</p>
      <p className="text-sm text-slate-400">{label}</p>
    </motion.div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [stats, setStats] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [recent, setRecent] = useState([]);
  const [favCount, setFavCount] = useState(0);

  useEffect(() => {
    api.get("/dashboard/stats").then((r) => setStats(r.data.stats))
      .catch((err) => {
        setLoadError(getErrorMessage(err, "Could not load dashboard"));
      });
    api.get("/recommendations/history").then((r) => setRecent(r.data.history.slice(0, 5))).catch(() => {});
    api.get("/favorites").then((r) => setFavCount(r.data.favorites.length)).catch(() => {});
  }, []);

  if (loadError) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <EmptyState title="Dashboard unavailable" hint={loadError}
          action={<Link to="/recommend" className="btn-primary">Continue browsing</Link>} />
      </div>
    );
  }

  if (!stats) return <Spinner label="Loading dashboard" />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold">Hi, {user.name.split(" ")[0]} 👋</h1>
          <p className="mt-1 text-sm text-slate-400">Here's your AutoGenius snapshot.</p>
        </div>
        <Link to="/recommend" className="btn-primary"><Sparkles size={16} /> New Recommendation</Link>
      </div>

      <div className="relative mb-8 overflow-hidden rounded-2xl border border-white/10 shadow-xl shadow-black/40">
        <img src={PERFORMANCE_IMAGE} alt="BMW M4 performance car" loading="lazy"
          onError={(e) => (e.currentTarget.src = FALLBACK_IMAGE)} className="h-44 w-full object-cover sm:h-56" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950/90 via-navy-950/40 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-center gap-1.5 p-6">
          <h2 className="font-display text-xl font-bold text-white drop-shadow sm:text-2xl">Drive smarter every day.</h2>
          <p className="max-w-md text-sm text-slate-300">Your garage, your history, your AI co-pilot — all in one place.</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={<Car size={20} />} label="Vehicles in dataset" value={stats.total_vehicles} delay={0} />
        <StatCard icon={<Brain size={20} />} label="Your recommendations" value={stats.my_recommendations ?? 0} delay={0.05} />
        <StatCard icon={<Heart size={20} />} label="Saved favourites" value={stats.my_favorites ?? favCount} delay={0.1} />
        <StatCard icon={<History size={20} />} label="Account type" value={user.role === "admin" ? "Admin" : "Member"} delay={0.15} />
      </div>

      {user.role === "admin" && (
        <div className="mt-6">
          <Link to="/admin" className="btn-ghost">Open Admin Panel <ArrowRight size={15} /></Link>
        </div>
      )}

      <h2 className="mb-4 mt-10 font-display text-xl font-bold">Recent recommendations</h2>
      {recent.length === 0 ? (
        <EmptyState
          icon="car"
          title="No recommendations yet"
          hint="Your history appears here after your first run."
          action={<Link to="/recommend" className="btn-primary">Start now</Link>}
        />
      ) : (
        <div className="space-y-3">
          {recent.map((r) => (
            <div key={r.id} className="card p-4">
              <p className="text-xs text-slate-500">{new Date(r.created_at).toLocaleString()}</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {Object.entries(r.preferences).filter(([, v]) => v).map(([k, v]) => (
                  <span key={k} className="tag">{k.replace(/_/g, " ")}: {String(v)}</span>
                ))}
              </div>
              <p className="mt-2 text-sm text-slate-300">
                Top match: <b className="text-white">{r.results[0].brand} {r.results[0].model}</b> — {fmtPrice(r.results[0].price)} ({r.results[0].match_score}%)
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
