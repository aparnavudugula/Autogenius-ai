import { useEffect, useMemo, useState } from "react";
import { Trophy, Crown, X, Scale } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from "recharts";
import api, { fmtPrice, fuelUnit, getErrorMessage } from "../services/api";
import Spinner from "../components/Spinner.jsx";
import EmptyState from "../components/EmptyState.jsx";
import VehicleImage from "../components/VehicleImage.jsx";
import { useToast } from "../context/ToastContext.jsx";

const COLORS = ["#2f6bff", "#22d3ee", "#f472b6"];

export default function Compare() {
  const [all, setAll] = useState([]);
  const [selected, setSelected] = useState([]);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    api.get("/vehicles").then((r) => {
      setAll(r.data.vehicles);
      const ids = JSON.parse(sessionStorage.getItem("compareIds") || "[]");
      if (ids.length >= 2) {
        setSelected(r.data.vehicles.filter((v) => ids.includes(v.id)));
      } else {
        // preselect a sensible default trio
        setSelected(r.data.vehicles.filter((v) => [16, 12, 35].includes(v.id)));
      }
    }).catch((err) => {
      toast(getErrorMessage(err, "Could not load vehicles"), "error");
      setLoading(false);
    }).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (selected.length >= 2 && selected.length <= 3) {
      api.post("/compare", { vehicle_ids: selected.map((v) => v.id) })
        .then((r) => setData(r.data))
        .catch((err) => toast(getErrorMessage(err, "Comparison failed"), "error"));
    } else {
      setData(null);
    }
  }, [selected]); // eslint-disable-line

  const toggle = (v) => {
    setSelected((s) => {
      if (s.find((x) => x.id === v.id)) return s.filter((x) => x.id !== v.id);
      if (s.length >= 3) {
        toast("You can compare at most 3 vehicles", "error");
        return s;
      }
      return [...s, v];
    });
  };

  const chartData = useMemo(() => {
    if (!data) return [];
    return data.vehicles.map((v, i) => ({
      name: `${v.model}`,
      price: v.price / 100000,
      mileage: v.mileage,
      speed: v.max_speed,
      maintenance: v.maintenance_cost / 1000,
      fill: COLORS[i],
    }));
  }, [data]);

  const rows = [
    ["Price", (v) => fmtPrice(v.price), "price"],
    ["Fuel type", (v) => v.fuel_type, null],
    ["Mileage", (v) => `${v.mileage} ${fuelUnit(v.fuel_type)}`, "mileage"],
    ["Seating", (v) => `${v.seating_capacity} seats`, "seating_capacity"],
    ["Top speed", (v) => `${v.max_speed} km/h`, "max_speed"],
    ["Engine / battery", (v) => (v.fuel_type === "Electric" ? `${v.engine_capacity} kWh` : `${v.engine_capacity} cc`), "engine_capacity"],
    ["Maintenance (est.)", (v) => `${fmtPrice(v.maintenance_cost)}/yr`, "maintenance_cost"],
    ["Transmission", (v) => v.transmission, null],
    ["Best for", (v) => v.usage_type, null],
  ];

  if (loading) return <Spinner label="Loading vehicles" />;

  const filtered = all.filter((v) =>
    `${v.brand} ${v.model}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <div className="mb-6">
        <h1 className="font-display text-3xl font-extrabold">Compare Vehicles</h1>
        <p className="mt-1 text-sm text-slate-400">Pick up to three vehicles — the best in each category is highlighted.</p>
      </div>

      {/* selector */}
      <div className="card mb-8 p-4">
        <input className="input mb-3" placeholder="Search brand or model…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <div className="flex max-h-44 flex-wrap gap-2 overflow-y-auto">
          {filtered.map((v) => {
            const on = selected.some((s) => s.id === v.id);
            return (
              <button key={v.id} onClick={() => toggle(v)}
                className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
                  on ? "border-accent bg-accent/15 text-white" : "border-white/10 text-slate-400 hover:border-white/25"
                }`}>
                {v.brand} {v.model}
              </button>
            );
          })}
        </div>
      </div>

      {selected.length === 0 ? (
        <EmptyState icon={Scale} title="No vehicles selected" hint="Select at least two vehicles above to compare." />
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {selected.map((v, i) => (
            <div key={v.id} className="card group relative overflow-hidden">
              <div className="relative h-40 overflow-hidden">
                <VehicleImage vehicle={v} className="h-40"
                  imgClassName="transition-transform duration-700 group-hover:scale-110" />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/85 to-transparent" />
                <span className="absolute left-3 top-3 h-3 w-3 rounded-full ring-2 ring-white/40" style={{ background: COLORS[i] }} />
                <button onClick={() => toggle(v)} title="Remove"
                  className="absolute right-3 top-3 rounded-lg bg-navy-950/70 p-1.5 text-slate-300 backdrop-blur transition hover:text-red-400">
                  <X size={15} />
                </button>
                <div className="absolute bottom-3 left-3">
                  <p className="font-display text-sm font-bold text-white">{v.brand} {v.model}</p>
                  <p className="text-xs text-slate-300">{fmtPrice(v.price)}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {data && (
        <>
          {/* table */}
          <div className="card mt-8 overflow-x-auto p-6">
            <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-bold">
              <Trophy size={18} className="text-amber-400" /> Specification comparison
            </h2>
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b border-white/10 text-left">
                  <th className="p-3 text-slate-400">Metric</th>
                  {data.vehicles.map((v, i) => (
                    <th key={v.id} className="p-3">
                      <span className="flex items-center gap-1.5 font-display text-white">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[i] }} />
                        {v.brand} {v.model}
                      </span>
                      <div className="mt-2 h-20 w-28 overflow-hidden rounded-lg border border-white/10">
                        <VehicleImage vehicle={v} className="h-20 w-28" />
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(([label, fmt, metric]) => (
                  <tr key={label} className="border-b border-white/5">
                    <td className="p-3 text-slate-400">{label}</td>
                    {data.vehicles.map((v) => {
                      const isBest = metric && data.best_per_metric[metric] === v.id;
                      return (
                        <td key={v.id} className={`p-3 ${isBest ? "font-bold text-emerald-400" : "text-slate-200"}`}>
                          {fmt(v)} {isBest && <Crown size={12} className="ml-1 inline text-amber-400" />}
                        </td>
                      );
                    })}
                  </tr>
                ))}
                <tr>
                  <td className="p-3 text-slate-400">Overall</td>
                  {data.vehicles.map((v) => (
                    <td key={v.id} className="p-3">
                      {data.best_overall === v.id ? (
                        <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-400">Best overall</span>
                      ) : <span className="text-slate-500">—</span>}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          {/* charts */}
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            {[
              { title: "Price (₹ lakh)", key: "price" },
              { title: "Mileage", key: "mileage" },
              { title: "Top speed (km/h)", key: "speed" },
              { title: "Maintenance (₹K / yr)", key: "maintenance" },
            ].map((c) => (
              <div key={c.key} className="card p-5">
                <h3 className="mb-4 text-sm font-semibold text-slate-300">{c.title}</h3>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1a2a52" />
                    <XAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 11 }} />
                    <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} />
                    <Tooltip contentStyle={{ background: "#101c3d", border: "1px solid #2f6bff", borderRadius: 12 }} />
                    <Bar dataKey={c.key} radius={[8, 8, 0, 0]}>
                      {chartData.map((d, i) => <Cell key={i} fill={COLORS[i]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
