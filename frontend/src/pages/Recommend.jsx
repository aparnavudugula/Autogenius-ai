import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Sparkles, IndianRupee, Gauge, Users, Fuel, Settings2, Building2, Wrench, Compass } from "lucide-react";
import api, { fmtPrice, getErrorMessage } from "../services/api";
import { useToast } from "../context/ToastContext.jsx";
import Spinner from "../components/Spinner.jsx";

const STEPS = ["Budget", "Category & Fuel", "Capacity & Efficiency", "Drivetrain & Brand", "Usage & Performance"];

const DEFAULTS = {
  budget_min: 400000,
  budget_max: 900000,
  vehicle_type: "Any",
  fuel_type: "Any",
  seating_capacity: 5,
  expected_mileage: 18,
  max_speed_preference: 160,
  transmission: "Any",
  brand_preference: "Any",
  primary_usage: "Both",
  maintenance_budget: 15000,
};

const TYPES = ["Any", "Car", "SUV", "Sedan", "Hatchback", "Bike", "Scooter", "EV"];
const FUELS = ["Any", "Petrol", "Diesel", "Electric", "Hybrid", "CNG"];
const USAGE = ["City", "Highway", "Both"];
const TRANSMISSION = ["Any", "Manual", "Automatic"];
const BRANDS = ["Any", "Maruti Suzuki", "Hyundai", "Tata", "Mahindra", "Toyota", "Honda", "Kia", "Renault", "Volkswagen", "Skoda", "MG", "Ather", "Ola Electric", "TVS", "Hero", "Bajaj", "Yamaha", "Royal Enfield", "KTM"];

function Radio({ options, value, onChange, render }) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
      {options.map((o) => (
        <button
          type="button"
          key={o}
          onClick={() => onChange(o)}
          className={`rounded-xl border px-3 py-2.5 text-sm font-medium transition ${
            value === o
              ? "border-accent bg-accent/15 text-white"
              : "border-white/10 bg-navy-900/60 text-slate-400 hover:border-white/25"
          }`}
        >
          {render ? render(o) : o}
        </button>
      ))}
    </div>
  );
}

export default function Recommend() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(DEFAULTS);
  const [busy, setBusy] = useState(false);
  const [apiError, setApiError] = useState(null);
  const nav = useNavigate();
  const { toast } = useToast();

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const next = () => {
    if (step === 0 && form.budget_max <= form.budget_min) {
      toast("Maximum budget must be greater than minimum", "error");
      return;
    }
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const submit = async () => {
    setBusy(true);
    setApiError(null);
    try {
      const r = await api.post("/recommendations", {
        ...form,
        seating_capacity: Number(form.seating_capacity),
        expected_mileage: Number(form.expected_mileage),
        max_speed_preference: Number(form.max_speed_preference),
        maintenance_budget: Number(form.maintenance_budget),
      });
      sessionStorage.setItem("lastRecommendation", JSON.stringify(r.data));
      sessionStorage.setItem("lastPreferences", JSON.stringify(form));
      toast("Recommendations ready", "success");
      nav("/results");
    } catch (err) {
      const msg = getErrorMessage(err, "Recommendation failed");
      setApiError(msg);
      toast(msg, "error");
    } finally {
      setBusy(false);
    }
  };

  if (busy) return <Spinner label="Running the KNN engine on your preferences" />;

  const err = form.budget_max <= form.budget_min;

  return (
    <div className="mx-auto max-w-3xl px-4 py-14">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-extrabold">Get your recommendation</h1>
        <p className="mt-1 text-sm text-slate-400">
          Step {step + 1} of {STEPS.length} — {STEPS[step]}
        </p>
        <div className="mt-4 flex gap-1.5">
          {STEPS.map((_, i) => (
            <div key={i} className={`h-1.5 flex-1 rounded-full transition-all ${i <= step ? "bg-accent" : "bg-white/10"}`} />
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.25 }} className="card space-y-6 p-6 sm:p-8">

        {step === 0 && (
          <>
            <div className="flex items-center gap-2 text-accent"><IndianRupee size={18} /><h2 className="font-display text-lg font-bold text-white">What's your budget?</h2></div>
            <div>
              <div className="flex justify-between text-sm"><span className="text-slate-400">Minimum</span><span className="font-semibold">{fmtPrice(form.budget_min)}</span></div>
              <input type="range" min={0} max={5000000} step={25000} value={form.budget_min}
                onChange={(e) => setForm({ ...form, budget_min: +e.target.value })} className="mt-2 w-full accent-accent" />
            </div>
            <div>
              <div className="flex justify-between text-sm"><span className="text-slate-400">Maximum</span><span className="font-semibold">{fmtPrice(form.budget_max)}</span></div>
              <input type="range" min={50000} max={5000000} step={25000} value={form.budget_max}
                onChange={(e) => setForm({ ...form, budget_max: +e.target.value })} className="mt-2 w-full accent-accent" />
              {err && <p className="mt-2 text-xs text-red-400">Maximum budget must exceed the minimum.</p>}
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[400000, 800000, 1500000, 3500000].map((b) => (
                <button key={b} onClick={() => setForm({ ...form, budget_min: 0, budget_max: b })}
                  className="tag hover:!border-accent">under {fmtPrice(b)}</button>
              ))}
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <div className="flex items-center gap-2 text-accent"><Fuel size={18} /><h2 className="font-display text-lg font-bold text-white">Category & fuel type</h2></div>
            <div>
              <label className="label">Vehicle category</label>
              <Radio options={TYPES} value={form.vehicle_type} onChange={set("vehicle_type")} />
            </div>
            <div>
              <label className="label">Fuel type</label>
              <Radio options={FUELS} value={form.fuel_type} onChange={set("fuel_type")} />
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div className="flex items-center gap-2 text-accent"><Users size={18} /><h2 className="font-display text-lg font-bold text-white">Capacity & efficiency</h2></div>
            <div>
              <label className="label">Seats needed: <span className="text-white">{form.seating_capacity}</span></label>
              <input type="range" min={1} max={8} value={form.seating_capacity} onChange={(e) => setForm({ ...form, seating_capacity: +e.target.value })} className="w-full accent-accent" />
            </div>
            <div>
              <label className="label">
                Expected mileage (km/l, or km/charge for EVs): <span className="text-white">{form.expected_mileage}</span>
              </label>
              <input type="range" min={10} max={450} step={5} value={form.expected_mileage} onChange={(e) => setForm({ ...form, expected_mileage: +e.target.value })} className="w-full accent-accent" />
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div className="flex items-center gap-2 text-accent"><Settings2 size={18} /><h2 className="font-display text-lg font-bold text-white">Drivetrain & brand</h2></div>
            <div>
              <label className="label">Transmission</label>
              <Radio options={TRANSMISSION} value={form.transmission} onChange={set("transmission")} />
            </div>
            <div>
              <label className="label"><Building2 size={12} className="mr-1 inline" />Preferred brand</label>
              <select className="input" value={form.brand_preference} onChange={(e) => setForm({ ...form, brand_preference: e.target.value })}>
                {BRANDS.map((b) => <option key={b} value={b} className="bg-navy-900">{b}</option>)}
              </select>
            </div>
          </>
        )}

        {step === 4 && (
          <>
            <div className="flex items-center gap-2 text-accent"><Compass size={18} /><h2 className="font-display text-lg font-bold text-white">Usage & performance</h2></div>
            <div>
              <label className="label">Primary usage</label>
              <Radio options={USAGE} value={form.primary_usage} onChange={set("primary_usage")} />
            </div>
            <div>
              <label className="label">Performance — desired top speed: <span className="text-white">{form.max_speed_preference} km/h</span></label>
              <input type="range" min={60} max={250} step={10} value={form.max_speed_preference} onChange={(e) => setForm({ ...form, max_speed_preference: +e.target.value })} className="w-full accent-accent" />
            </div>
            <div>
              <label className="label">
                <Wrench size={12} className="mr-1 inline" />Annual maintenance budget: <span className="text-white">{fmtPrice(form.maintenance_budget)}</span>
              </label>
              <input type="range" min={2000} max={50000} step={1000} value={form.maintenance_budget} onChange={(e) => setForm({ ...form, maintenance_budget: +e.target.value })} className="w-full accent-accent" />
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-accent/10 p-3 text-xs text-accent">
              <Gauge size={14} /> Ready — the engine will score every vehicle and return your top 5.
            </div>
          </>
        )}
      </motion.div>
      </AnimatePresence>

      {apiError && (
        <div className="mt-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {apiError}
        </div>
      )}

      <div className="mt-6 flex justify-between">
        <button onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} className="btn-ghost">
          <ChevronLeft size={16} /> Back
        </button>
        {step < STEPS.length - 1 ? (
          <button onClick={next} className="btn-primary" disabled={err}>
            Next <ChevronRight size={16} />
          </button>
        ) : (
          <button onClick={submit} className="btn-primary">
            <Sparkles size={16} /> Get Recommendations
          </button>
        )}
      </div>
    </div>
  );
}
