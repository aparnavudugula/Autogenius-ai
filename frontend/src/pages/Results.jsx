import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Trophy, Wallet, Fuel, Zap, Users, ThumbsUp, ThumbsDown, Sparkles, Brain, RotateCcw, Scale, Info } from "lucide-react";
import { fmtPrice, fuelUnit } from "../services/api";
import EmptyState from "../components/EmptyState.jsx";
import VehicleCard from "../components/VehicleCard.jsx";
import VehicleImage from "../components/VehicleImage.jsx";
import { useToast } from "../context/ToastContext.jsx";

const HIGHLIGHTS = [
  { key: "best_overall", label: "Best Overall Match", icon: <Trophy size={16} className="text-amber-400" /> },
  { key: "best_budget", label: "Best Budget Option", icon: <Wallet size={16} className="text-emerald-400" /> },
  { key: "best_mileage", label: "Best Mileage Option", icon: <Fuel size={16} className="text-sky-400" /> },
  { key: "best_performance", label: "Best Performance Option", icon: <Zap size={16} className="text-orange-400" /> },
  { key: "best_family", label: "Best Family Vehicle", icon: <Users size={16} className="text-pink-400" /> },
];

export default function Results() {
  const [data, setData] = useState(null);
  const [prefs, setPrefs] = useState(null);
  const [compare, setCompare] = useState([]);
  const nav = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const raw = sessionStorage.getItem("lastRecommendation");
    if (raw) {
      setData(JSON.parse(raw));
      setPrefs(JSON.parse(sessionStorage.getItem("lastPreferences") || "null"));
    }
  }, []);

  if (!data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <EmptyState
          title="No recommendations yet"
          hint="Take the preference quiz and the KNN engine will build your shortlist."
          action={<Link to="/recommend" className="btn-primary"><Sparkles size={16} /> Start Recommendation</Link>}
        />
      </div>
    );
  }

  const { results, highlights, ai_explanation: ai } = data;

  const addToCompare = (v) => {
    setCompare((c) => (c.find((x) => x.id === v.id) ? c : c.length >= 3 ? c : [...c, v]));
    toast(`${v.brand} ${v.model} added to comparison`, "success");
  };

  const goCompare = () => {
    if (compare.length < 2) {
      toast("Select at least 2 vehicles to compare", "error");
      return;
    }
    sessionStorage.setItem("compareIds", JSON.stringify(compare.map((v) => v.id)));
    nav("/compare");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold">Your Top {results.length} Matches</h1>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-400">
            <Brain size={14} className="text-accent" /> {data.engine}
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={goCompare} className="btn-ghost"><Scale size={16} /> Compare ({compare.length}/3)</button>
          <Link to="/recommend" className="btn-primary"><RotateCcw size={16} /> Refine</Link>
        </div>
      </div>

      {/* budget note */}
      {data.budget_relaxed && (
        <div className="mb-6 rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-300">
          No vehicle in our dataset fits that budget, so we are showing the most affordable
          options available instead. The cheapest vehicle starts at ₹75,000.
        </div>
      )}

      {/* AI explanation */}
      <div className="card mb-8 border-accent/20 p-5">
        <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-accent">
          <Sparkles size={14} /> AI Explanation ({ai.source === "openai" ? "OpenAI" : "rule-based"})
        </p>
        <p className="text-sm leading-relaxed text-slate-300">{ai.text}</p>
        {prefs && (
          <p className="mt-3 flex flex-wrap gap-1.5">
            {Object.entries(prefs).filter(([, v]) => v).map(([k, v]) => (
              <span key={k} className="tag">{k.replace(/_/g, " ")}: {String(v)}</span>
            ))}
          </p>
        )}
      </div>

      {/* Highlights */}
      <div className="mb-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {HIGHLIGHTS.map((h) => {
          const v = highlights[h.key];
          if (!v) return null;
          return (
            <div key={h.key} className="glass rounded-2xl p-4">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                {h.icon} {h.label}
              </p>
              <p className="mt-2 text-sm font-bold">{v.brand} {v.model}</p>
              <p className="text-xs text-accent">{fmtPrice(v.price)} · {v.match_score}% match</p>
            </div>
          );
        })}
      </div>

      {/* Cards grid */}
      <h2 className="mb-4 font-display text-xl font-bold">All matches</h2>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {results.map((v) => (
          <VehicleCard key={v.id} vehicle={v} matchScore={v.match_score} onCompare={addToCompare}
            compared={compare.some((c) => c.id === v.id)} />
        ))}
      </div>

      {/* Why recommended */}
      <h2 className="mb-4 mt-12 font-display text-xl font-bold">Why each vehicle was recommended</h2>
      <div className="space-y-4">
        {results.map((v, i) => (
          <motion.div key={v.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="card p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="h-20 w-32 shrink-0 overflow-hidden rounded-xl border border-white/10 shadow-lg shadow-black/30">
                  <VehicleImage vehicle={v} className="h-20 w-32" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold">{v.brand} {v.model}</h3>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    <span className="tag">{v.vehicle_type}</span>
                    <span className="tag">{v.fuel_type}</span>
                    <span className="tag">{v.transmission}</span>
                    <span className="tag">{v.mileage} {fuelUnit(v.fuel_type)}</span>
                    {v.estimated === "Y" && <span className="tag !text-amber-400">estimated specs</span>}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="font-display text-2xl font-extrabold text-accent">{v.match_score}%</p>
                <p className="text-[11px] text-slate-500">KNN distance {v.knn_distance}</p>
              </div>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Why recommended</p>
                <ul className="space-y-1 text-sm text-slate-300">
                  {v.reasons.map((r, j) => <li key={j} className="flex gap-1.5"><Trophy size={13} className="mt-0.5 shrink-0 text-accent" />{r}</li>)}
                </ul>
              </div>
              <div>
                <p className="mb-2 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-slate-400"><ThumbsUp size={12} className="text-emerald-400" /> Advantages</p>
                <ul className="space-y-1 text-sm text-emerald-300/90">
                  {v.advantages.filter(Boolean).map((a, j) => <li key={j}>• {a}</li>)}
                </ul>
              </div>
              <div>
                <p className="mb-2 flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-slate-400"><ThumbsDown size={12} className="text-red-400" /> Disadvantages</p>
                <ul className="space-y-1 text-sm text-red-300/90">
                  {v.disadvantages.filter(Boolean).map((d, j) => <li key={j}>• {d}</li>)}
                </ul>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <Link to={`/vehicles/${v.id}`} className="btn-ghost !py-2 text-xs">View Details</Link>
              <button onClick={() => addToCompare(v)} className="btn-ghost !py-2 text-xs"><Scale size={13} /> Compare</button>
            </div>
          </motion.div>
        ))}
      </div>

      <p className="mt-8 flex items-center gap-1.5 text-xs text-slate-500">
        <Info size={13} /> Match scores are computed from KNN feature distance and weighted business constraints. Specifications marked "estimated" are sample data.
      </p>
    </div>
  );
}
