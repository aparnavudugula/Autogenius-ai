import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, ThumbsUp, ThumbsDown, Heart, Gauge, Users, Zap, Wrench, Fuel, Cog, BadgeIndianRupee, Info } from "lucide-react";
import api, { fmtPrice, fuelUnit, getErrorMessage } from "../services/api";
import { useToast } from "../context/ToastContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import Spinner from "../components/Spinner.jsx";
import EmptyState from "../components/EmptyState.jsx";
import VehicleImage from "../components/VehicleImage.jsx";

export default function VehicleDetails() {
  const { id } = useParams();
  const [v, setV] = useState(null);
  const [error, setError] = useState(null);
  const { toast } = useToast();
  const { user } = useAuth();

  useEffect(() => {
    setV(null);
    setError(null);
    api.get(`/vehicles/${id}`).then((r) => setV(r.data.vehicle)).catch((err) => setError(getErrorMessage(err, "Could not load vehicle")));
  }, [id]);

  if (error) return <div className="mx-auto max-w-3xl px-4 py-20"><EmptyState title="Could not load vehicle" hint={error} /></div>;
  if (!v) return <Spinner label="Loading vehicle" />;

  const specs = [
    { icon: <BadgeIndianRupee size={15} />, label: "Price", value: fmtPrice(v.price) },
    { icon: <Fuel size={15} />, label: "Fuel", value: v.fuel_type },
    { icon: <Gauge size={15} />, label: "Mileage", value: `${v.mileage} ${fuelUnit(v.fuel_type)}` },
    { icon: <Users size={15} />, label: "Seating", value: `${v.seating_capacity} seats` },
    { icon: <Zap size={15} />, label: "Top speed", value: `${v.max_speed} km/h` },
    { icon: <Cog size={15} />, label: "Transmission", value: v.transmission },
    { icon: <Wrench size={15} />, label: "Engine / battery", value: v.fuel_type === "Electric" ? `${v.engine_capacity} kWh` : `${v.engine_capacity} cc` },
    { icon: <Wrench size={15} />, label: "Maintenance (est.)", value: `${fmtPrice(v.maintenance_cost)}/yr` },
    { icon: <Info size={15} />, label: "Best for", value: v.usage_type },
  ];

  const saveFavorite = async () => {
    if (!user) {
      toast("Login to save favourites", "error");
      return;
    }
    try {
      await api.post("/favorites", { vehicle_id: v.id });
      toast(`${v.model} saved to favourites`, "success");
    } catch (e) {
      toast(getErrorMessage(e, "Could not save"), "error");
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <Link to="/recommend" className="mb-6 inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white">
        <ArrowLeft size={15} /> Back
      </Link>

      <div className="card overflow-hidden">
        <div className="relative h-64 overflow-hidden sm:h-96">
          <VehicleImage vehicle={v} className="h-64 sm:h-96"
            imgClassName="transition-transform duration-700 hover:scale-105"
            alt={`${v.brand} ${v.model}`} />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/95 via-navy-950/20 to-transparent" />
          <span className="tag absolute left-4 top-4 bg-navy-950/70 backdrop-blur">{v.vehicle_type}</span>
          <button onClick={saveFavorite} className="absolute right-4 top-4 flex items-center gap-1.5 rounded-xl bg-navy-950/70 px-3 py-2 text-sm text-slate-200 backdrop-blur transition hover:text-red-400">
            <Heart size={16} /> Save
          </button>
          <div className="absolute bottom-4 left-4">
            <h1 className="font-display text-2xl font-extrabold text-white drop-shadow sm:text-4xl">{v.brand} {v.model}</h1>
            {v.estimated === "Y" && (
              <p className="mt-1 text-xs text-amber-400">Estimated specifications (sample data)</p>
            )}
          </div>
        </div>

        <div className="grid gap-6 p-6 sm:p-8 md:grid-cols-2">
          <div>
            <h2 className="mb-3 font-display text-lg font-bold">Specifications</h2>
            <div className="grid grid-cols-2 gap-3">
              {specs.map((s) => (
                <div key={s.label} className="rounded-xl bg-white/5 p-3">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">{s.icon}{s.label}</p>
                  <p className="mt-1 text-sm font-semibold text-white">{s.value}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-5">
            <div>
              <h2 className="mb-2 font-display text-lg font-bold text-emerald-400">Advantages</h2>
              <ul className="space-y-1 text-sm text-slate-300">
                {v.advantages.filter(Boolean).map((a, i) => <li key={i} className="flex gap-1.5"><ThumbsUp size={13} className="mt-0.5 shrink-0 text-emerald-400" />{a}</li>)}
              </ul>
            </div>
            <div>
              <h2 className="mb-2 font-display text-lg font-bold text-red-400">Disadvantages</h2>
              <ul className="space-y-1 text-sm text-slate-300">
                {v.disadvantages.filter(Boolean).map((d, i) => <li key={i} className="flex gap-1.5"><ThumbsDown size={13} className="mt-0.5 shrink-0 text-red-400" />{d}</li>)}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6 text-center text-xs text-slate-500">
        All figures come from the AutoGenius sample dataset and are labelled estimated unless verified.
      </motion.p>
    </div>
  );
}
