import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Mail, Shield, Heart, Trash2, Brain, User2 } from "lucide-react";
import api, { fmtPrice, getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import Spinner from "../components/Spinner.jsx";
import EmptyState from "../components/EmptyState.jsx";
import VehicleImage from "../components/VehicleImage.jsx";

export default function Profile() {
  const { user } = useAuth();
  const [favs, setFavs] = useState(null);
  const [history, setHistory] = useState(null);
  const { toast } = useToast();

  useEffect(() => {
    api.get("/favorites").then((r) => setFavs(r.data.favorites))
      .catch((err) => { setFavs([]); toast(getErrorMessage(err, "Could not load favourites"), "error"); });
    api.get("/recommendations/history").then((r) => setHistory(r.data.history))
      .catch(() => setHistory([]));
  }, []);

  if (!user) return null;

  const removeFav = async (id, model) => {
    try {
      await api.delete(`/favorites/${id}`);
      setFavs((f) => f.filter((x) => x.id !== id));
      toast(`${model} removed`, "success");
    } catch (err) {
      toast(getErrorMessage(err, "Could not remove"), "error");
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <div className="card mb-8 flex flex-wrap items-center gap-6 p-6">
        <span className="flex h-20 w-20 items-center justify-center rounded-3xl bg-accent/20 text-accent">
          <User2 size={36} />
        </span>
        <div className="flex-1">
          <h1 className="font-display text-2xl font-extrabold">{user.name}</h1>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-400"><Mail size={14} /> {user.email}</p>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
            <Shield size={12} /> Role: {user.role}
          </p>
        </div>
      </div>

      <h2 className="mb-4 flex items-center gap-2 font-display text-xl font-bold"><Heart size={18} className="text-red-400" /> Saved Vehicles</h2>
      {!favs ? <Spinner label="Loading favourites" /> : favs.length === 0 ? (
        <EmptyState icon={Heart} title="No saved vehicles" hint="Save vehicles from the details page to see them here." action={<Link to="/recommend" className="btn-primary">Explore</Link>} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {favs.map((f) => (
            <div key={f.id} className="card flex items-center justify-between gap-3 p-4">
              <div className="flex items-center gap-3">
                <div className="h-14 w-24 shrink-0 overflow-hidden rounded-xl border border-white/10">
                  <VehicleImage vehicle={f.vehicle} className="h-14 w-24" />
                </div>
                <div>
                  <Link to={`/vehicles/${f.vehicle.id}`} className="font-semibold hover:text-accent">
                    {f.vehicle.brand} {f.vehicle.model}
                  </Link>
                  <p className="text-xs text-slate-400">{fmtPrice(f.vehicle.price)} · {f.vehicle.fuel_type}</p>
                </div>
              </div>
              <button onClick={() => removeFav(f.id, f.vehicle.model)} className="text-slate-500 hover:text-red-400">
                <Trash2 size={17} />
              </button>
            </div>
          ))}
        </div>
      )}

      <h2 className="mb-4 mt-10 flex items-center gap-2 font-display text-xl font-bold"><Brain size={18} className="text-accent" /> Recommendation History</h2>
      {!history ? <Spinner label="Loading history" /> : history.length === 0 ? (
        <EmptyState icon={Brain} title="No history yet" hint="Run a recommendation to start your history." />
      ) : (
        <div className="space-y-3">
          {history.slice(0, 10).map((r) => (
            <div key={r.id} className="card p-4">
              <p className="text-xs text-slate-500">{new Date(r.created_at).toLocaleString()}</p>
              <p className="mt-1.5 text-sm text-slate-300">
                Top: <b className="text-white">{r.results[0]?.brand} {r.results[0]?.model}</b>
                {r.results[0] && ` — ${r.results[0].match_score}% match`}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {r.results.length} vehicles · budget {r.preferences.budget_min ? fmtPrice(r.preferences.budget_min) : "—"} – {fmtPrice(r.preferences.budget_max)}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
