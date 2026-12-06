import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, X, Users, Car, Brain, Heart } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import api, { fmtPrice, getErrorMessage } from "../services/api";
import { useToast } from "../context/ToastContext.jsx";
import Spinner from "../components/Spinner.jsx";
import VehicleImage from "../components/VehicleImage.jsx";

const EMPTY_FORM = {
  brand: "", model: "", vehicle_type: "SUV", price: "", fuel_type: "Petrol",
  mileage: "", seating_capacity: 5, max_speed: "", transmission: "Manual",
  engine_capacity: "", maintenance_cost: "", usage_type: "City",
  advantages: "", disadvantages: "", estimated: "Y",
};

const PIE_COLORS = ["#2f6bff", "#22d3ee", "#f472b6", "#f59e0b", "#34d399", "#a78bfa"];

export default function Admin() {
  const [stats, setStats] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();

  const load = () => {
    api.get("/dashboard/stats").then((r) => setStats(r.data.stats))
      .catch((err) => setLoadError(getErrorMessage(err, "Could not load admin data")));
    api.get("/vehicles").then((r) => setVehicles(r.data.vehicles))
      .catch((err) => toast(getErrorMessage(err, "Could not load vehicles"), "error"));
  };
  useEffect(load, []);

  if (!stats) {
    return loadError ? (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-extrabold">Admin data unavailable</h1>
        <p className="mt-2 text-sm text-slate-400">{loadError}</p>
        <button className="btn-primary mt-6" onClick={load}>Retry</button>
      </div>
    ) : (
      <Spinner label="Loading admin data" />
    );
  }

  const openNew = () => { setForm(EMPTY_FORM); setEditingId(null); setShowForm(true); };
  const openEdit = (v) => {
    setForm({ ...v, advantages: v.advantages.join("|"), disadvantages: v.disadvantages.join("|") });
    setEditingId(v.id);
    setShowForm(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    const payload = { ...form, price: +form.price, mileage: +form.mileage, max_speed: +form.max_speed,
      engine_capacity: +form.engine_capacity, maintenance_cost: +form.maintenance_cost,
      seating_capacity: +form.seating_capacity };
    try {
      if (editingId) {
        await api.put(`/vehicles/${editingId}`, payload);
        toast("Vehicle updated", "success");
      } else {
        await api.post("/vehicles", payload);
        toast("Vehicle added", "success");
      }
      setShowForm(false);
      load();
    } catch (err) {
      toast(err.response?.data?.message || "Save failed", "error");
    } finally {
      setBusy(false);
    }
  };

  const del = async (v) => {
    if (!confirm(`Delete ${v.brand} ${v.model}?`)) return;
    try {
      await api.delete(`/vehicles/${v.id}`);
      toast("Vehicle deleted", "success");
      load();
    } catch (err) {
      toast(getErrorMessage(err, "Delete failed"), "error");
    }
  };

  const pieData = Object.entries(stats.by_type || {}).map(([name, value]) => ({ name, value }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-slate-400">Manage the dataset and monitor platform activity.</p>
        </div>
        <button onClick={openNew} className="btn-primary"><Plus size={16} /> Add Vehicle</button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { icon: <Car size={20} />, label: "Vehicles", value: stats.total_vehicles },
          { icon: <Users size={20} />, label: "Users", value: stats.total_users },
          { icon: <Brain size={20} />, label: "Recommendations", value: stats.total_recommendations },
          { icon: <Heart size={20} />, label: "Favourites", value: stats.total_favorites },
        ].map((s) => (
          <div key={s.label} className="card p-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/15 text-accent">{s.icon}</span>
            <p className="mt-3 font-display text-2xl font-extrabold">{s.value}</p>
            <p className="text-sm text-slate-400">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-1">
          <h3 className="mb-3 text-sm font-semibold text-slate-300">Dataset by category</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3}>
                {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: "#101c3d", border: "1px solid #2f6bff", borderRadius: 12 }} />
              <Legend wrapperStyle={{ fontSize: 12, color: "#94a3b8" }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card overflow-x-auto p-5 lg:col-span-2">
          <h3 className="mb-3 text-sm font-semibold text-slate-300">Dataset ({vehicles.length})</h3>
          <table className="w-full min-w-[600px] text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left text-slate-400">
                <th className="p-2">Vehicle</th><th className="p-2">Type</th><th className="p-2">Price</th><th className="p-2">Fuel</th><th className="p-2"></th>
              </tr>
            </thead>
            <tbody>
              {vehicles.map((v) => (
                <tr key={v.id} className="border-b border-white/5">
                  <td className="p-2">
                    <div className="flex items-center gap-2.5">
                      <div className="h-11 w-16 shrink-0 overflow-hidden rounded-lg border border-white/10">
                        <VehicleImage vehicle={v} className="h-11 w-16" />
                      </div>
                      <span className="font-medium">{v.brand} {v.model}</span>
                    </div>
                  </td>
                  <td className="p-2 text-slate-400">{v.vehicle_type}</td>
                  <td className="p-2 text-slate-300">{fmtPrice(v.price)}</td>
                  <td className="p-2 text-slate-400">{v.fuel_type}</td>
                  <td className="p-2">
                    <div className="flex justify-end gap-1.5">
                      <button onClick={() => openEdit(v)} className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"><Pencil size={15} /></button>
                      <button onClick={() => del(v)} className="rounded-lg p-1.5 text-slate-400 hover:bg-red-500/15 hover:text-red-400"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setShowForm(false)}>
          <div className="card max-h-[90vh] w-full max-w-2xl overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">{editingId ? "Edit" : "Add"} vehicle</h3>
              <button onClick={() => setShowForm(false)} className="text-slate-400 hover:text-white"><X size={20} /></button>
            </div>
            <form onSubmit={save} className="grid gap-3 sm:grid-cols-2">
              <div><label className="label">Brand</label><input className="input" required value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} /></div>
              <div><label className="label">Model</label><input className="input" required value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} /></div>
              <div>
                <label className="label">Type</label>
                <select className="input" value={form.vehicle_type} onChange={(e) => setForm({ ...form, vehicle_type: e.target.value })}>
                  {["Hatchback", "Sedan", "SUV", "Bike", "Scooter", "EV"].map((t) => <option key={t} className="bg-navy-900">{t}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Fuel</label>
                <select className="input" value={form.fuel_type} onChange={(e) => setForm({ ...form, fuel_type: e.target.value })}>
                  {["Petrol", "Diesel", "Electric", "Hybrid", "CNG"].map((t) => <option key={t} className="bg-navy-900">{t}</option>)}
                </select>
              </div>
              <div><label className="label">Price (₹)</label><input className="input" type="number" required value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></div>
              <div><label className="label">Mileage</label><input className="input" type="number" step="0.1" required value={form.mileage} onChange={(e) => setForm({ ...form, mileage: e.target.value })} /></div>
              <div><label className="label">Seating</label><input className="input" type="number" min="1" max="8" required value={form.seating_capacity} onChange={(e) => setForm({ ...form, seating_capacity: e.target.value })} /></div>
              <div><label className="label">Max speed (km/h)</label><input className="input" type="number" required value={form.max_speed} onChange={(e) => setForm({ ...form, max_speed: e.target.value })} /></div>
              <div>
                <label className="label">Transmission</label>
                <select className="input" value={form.transmission} onChange={(e) => setForm({ ...form, transmission: e.target.value })}>
                  {["Manual", "Automatic"].map((t) => <option key={t} className="bg-navy-900">{t}</option>)}
                </select>
              </div>
              <div><label className="label">Engine cc / battery kWh</label><input className="input" type="number" required value={form.engine_capacity} onChange={(e) => setForm({ ...form, engine_capacity: e.target.value })} /></div>
              <div><label className="label">Maintenance (₹/yr)</label><input className="input" type="number" required value={form.maintenance_cost} onChange={(e) => setForm({ ...form, maintenance_cost: e.target.value })} /></div>
              <div>
                <label className="label">Usage</label>
                <select className="input" value={form.usage_type} onChange={(e) => setForm({ ...form, usage_type: e.target.value })}>
                  {["City", "Highway", "Both"].map((t) => <option key={t} className="bg-navy-900">{t}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2"><label className="label">Advantages (pipe | separated)</label><input className="input" value={form.advantages} onChange={(e) => setForm({ ...form, advantages: e.target.value })} /></div>
              <div className="sm:col-span-2"><label className="label">Disadvantages (pipe | separated)</label><input className="input" value={form.disadvantages} onChange={(e) => setForm({ ...form, disadvantages: e.target.value })} /></div>
              <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="btn-ghost">Cancel</button>
                <button type="submit" disabled={busy} className="btn-primary">{editingId ? "Update" : "Add"} vehicle</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
