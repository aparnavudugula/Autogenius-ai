import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Sparkles, ArrowRight, Brain, Database, LineChart, ShieldCheck, Gauge, Zap, ChevronRight } from "lucide-react";
import api, { getErrorMessage } from "../services/api";
import VehicleCard from "../components/VehicleCard.jsx";
import Spinner from "../components/Spinner.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { HERO_IMAGE, BANNER_IMAGE, BRANDS, getCategoryImage, FALLBACK_IMAGE } from "../services/images";

const HOW = [
  {
    icon: <Sparkles className="text-accent" size={24} />,
    title: "Tell us your needs",
    text: "Set your budget, preferred body type, fuel, mileage and usage in a quick guided form.",
  },
  {
    icon: <Brain className="text-accent" size={24} />,
    title: "AI analyses the dataset",
    text: "A K-Nearest Neighbors model compares your profile against every vehicle's feature vector.",
  },
  {
    icon: <LineChart className="text-accent" size={24} />,
    title: "Get your top 5 matches",
    text: "Ranked results with match scores, reasons, pros and cons, plus best-in-category picks.",
  },
];

const WHY = [
  { icon: <Brain size={20} />, title: "Real machine learning", text: "Scikit-learn KNN with standardized features, not random picks." },
  { icon: <Database size={20} />, title: "53-vehicle dataset", text: "Cars, SUVs, bikes, scooters and EVs from top Indian brands." },
  { icon: <ShieldCheck size={20} />, title: "Honest data", text: "Every spec is clearly labelled estimated or verified." },
  { icon: <Gauge size={20} />, title: "Compare visually", text: "Interactive charts to compare up to three vehicles side by side." },
  { icon: <Zap size={20} />, title: "Fast results", text: "Recommendations computed in milliseconds on your machine." },
  { icon: <ArrowRight size={20} />, title: "Zero bias", text: "Deterministic ranking from feature distances and business weights." },
];

const CATEGORIES = [
  { type: "SUV", label: "SUVs", desc: "Bold stance, space & safety" },
  { type: "Hatchback", label: "Hatchbacks", desc: "Compact city companions" },
  { type: "Sedan", label: "Sedans", desc: "Comfort & refined cruising" },
  { type: "Bike", label: "Bikes", desc: "Performance on two wheels" },
  { type: "Scooter", label: "Scooters", desc: "Effortless city commutes" },
  { type: "EV", label: "Electric", desc: "Zero emission mobility" },
];

export default function Landing() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [compare, setCompare] = useState([]);
  const [counts, setCounts] = useState({});
  const { toast } = useToast();

  useEffect(() => {
    api
      .get("/vehicles")
      .then((r) => {
        setFeatured(r.data.vehicles.slice(0, 6));
        const c = {};
        r.data.vehicles.forEach((v) => (c[v.vehicle_type] = (c[v.vehicle_type] || 0) + 1));
        setCounts(c);
      })
      .catch((err) => toast(getErrorMessage(err, "Could not load vehicles"), "error"))
      .finally(() => setLoading(false));
  }, []);

  const addToCompare = (v) => {
    setCompare((c) =>
      c.find((x) => x.id === v.id) ? c : c.length >= 3 ? c : [...c, v]
    );
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={HERO_IMAGE} alt="Premium sports car" className="h-full w-full object-cover opacity-40" />
          <div className="absolute inset-0 bg-gradient-to-b from-navy-950/70 via-navy-950/60 to-navy-950" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 py-24 text-center sm:py-32">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="tag mx-auto mb-6 !border-accent/30 !bg-accent/10 !text-accent backdrop-blur">
              <Sparkles size={13} /> AI-Powered Vehicle Recommendations
            </span>
            <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight drop-shadow-lg sm:text-6xl">
              Find Your Perfect Ride
              <br />
              <span className="bg-gradient-to-r from-accent via-purple-400 to-accent-light bg-clip-text text-transparent">
                with AI.
              </span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-base text-slate-300 drop-shadow sm:text-lg">
              AutoGenius AI analyses your budget, lifestyle and preferences with a
              K-Nearest Neighbors machine learning engine to recommend the five best
              vehicles for you from a curated Indian market dataset.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <Link to="/recommend" className="btn-primary !px-8 !py-3 !text-base shadow-[0_10px_40px_-10px_rgba(47,107,255,0.8)]">
                Get Started <ArrowRight size={18} />
              </Link>
              <Link to="/compare" className="btn-ghost !px-8 !py-3 !text-base backdrop-blur">
                Compare Vehicles
              </Link>
            </div>
            <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm text-slate-400">
              <span>53 vehicles</span>
              <span className="h-1 w-1 rounded-full bg-slate-600" />
              <span>19 brands</span>
              <span className="h-1 w-1 rounded-full bg-slate-600" />
              <span>6 categories</span>
              <span className="h-1 w-1 rounded-full bg-slate-600" />
              <span>KNN engine</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Category cards */}
      <section className="mx-auto max-w-7xl px-4 py-20">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold sm:text-3xl">Browse by Category</h2>
            <p className="mt-1 text-sm text-slate-400">Every category in the dataset, with real vehicle photography.</p>
          </div>
          <Link to="/recommend" className="hidden items-center gap-1 text-sm font-semibold text-accent hover:underline sm:flex">
            Find your match <ChevronRight size={15} />
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((c, i) => (
            <motion.div key={c.type} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.06 }}>
              <Link to="/recommend" className="group relative block h-52 overflow-hidden rounded-2xl border border-white/10 shadow-lg shadow-black/40 transition hover:border-accent/50">
                <img src={getCategoryImage(c.type)} alt={`${c.label} category`}
                  loading="lazy" onError={(e) => (e.currentTarget.src = FALLBACK_IMAGE)}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/95 via-navy-950/25 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-xl font-bold text-white">{c.label}</h3>
                    <span className="tag bg-navy-950/70 backdrop-blur">{counts[c.type] || 0} models</span>
                  </div>
                  <p className="mt-1 text-sm text-slate-300">{c.desc}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-7xl px-4 pb-4">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold sm:text-3xl">Featured Vehicles</h2>
            <p className="mt-1 text-sm text-slate-400">Top picks from the current dataset</p>
          </div>
          <Link to="/recommend" className="hidden text-sm font-semibold text-accent hover:underline sm:block">
            Find your match →
          </Link>
        </div>
        {loading ? (
          <Spinner label="Loading vehicles" />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((v) => (
              <VehicleCard key={v.id} vehicle={v} onCompare={addToCompare}
                compared={compare.some((c) => c.id === v.id)} />
            ))}
          </div>
        )}
      </section>

      {/* Popular brands */}
      <section className="mx-auto max-w-7xl px-4 py-20">
        <h2 className="font-display text-2xl font-bold sm:text-3xl">Popular Brands</h2>
        <p className="mt-1 text-sm text-slate-400">The manufacturers behind our dataset.</p>
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {BRANDS.map((b, i) => (
            <motion.div key={b.name} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.04 }}
              className="glass flex flex-col items-center gap-3 rounded-2xl p-5 transition hover:border-accent/40">
              <img src={b.logo} alt={`${b.name} logo`} loading="lazy"
                onError={(e) => (e.currentTarget.style.display = "none")}
                className="h-14 w-auto max-w-[120px] object-contain opacity-90 transition hover:opacity-100" />
              <p className="text-sm font-semibold text-slate-200">{b.name}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-20">
        <h2 className="text-center font-display text-2xl font-bold sm:text-3xl">How It Works</h2>
        <p className="mt-2 text-center text-sm text-slate-400">
          Three steps from preferences to a ranked shortlist.
        </p>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {HOW.map((s, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="card p-6"
            >
              <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-accent/15">
                {s.icon}
              </span>
              <h3 className="font-display text-lg font-semibold">
                {i + 1}. {s.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{s.text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Why choose (with banner image) */}
      <section className="border-y border-white/5 bg-navy-900/40 py-20">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-center font-display text-2xl font-bold sm:text-3xl">
            Why Choose AutoGenius AI
          </h2>
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            <div className="relative overflow-hidden rounded-2xl border border-white/10 shadow-xl shadow-black/40 lg:row-span-2">
              <img src={BANNER_IMAGE} alt="Performance sedan at night" loading="lazy"
                onError={(e) => (e.currentTarget.src = FALLBACK_IMAGE)}
                className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 to-transparent" />
              <div className="absolute bottom-5 left-5">
                <p className="font-display text-lg font-bold text-white">Obsessed with performance</p>
                <p className="text-sm text-slate-300">Scored on speed, torque and running costs.</p>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2 lg:grid-cols-3">
              {WHY.map((w, i) => (
                <div key={i} className="glass flex items-start gap-4 rounded-2xl p-5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-accent/25 to-purple-500/25 text-accent">
                    {w.icon}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold">{w.title}</h3>
                    <p className="mt-1 text-sm text-slate-400">{w.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h2 className="font-display text-3xl font-extrabold sm:text-4xl">
          Ready to meet your perfect ride?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-slate-400">
          It takes under two minutes. No sign-up required to get a recommendation.
        </p>
        <Link to="/recommend" className="btn-primary mt-8 !px-10 !py-3.5 !text-base">
          Start Recommendation <ArrowRight size={18} />
        </Link>
      </section>
    </div>
  );
}
