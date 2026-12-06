import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Car, LogIn } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { getErrorMessage } from "../services/api";
import { useToast } from "../context/ToastContext.jsx";

export default function Login() {
  const { login } = useAuth();
  const { toast } = useToast();
  const nav = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const u = await login(form.email, form.password);
      toast(`Welcome back, ${u.name}!`, "success");
      nav(u.role === "admin" ? "/admin" : "/dashboard");
    } catch (err) {
      toast(getErrorMessage(err, "Login failed"), "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-20">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full">
        <div className="card p-8">
          <span className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent">
            <Car size={26} className="text-white" />
          </span>
          <h1 className="text-center font-display text-2xl font-bold">Welcome back</h1>
          <p className="mt-1 text-center text-sm text-slate-400">
            Log in to see your saved vehicles and history
          </p>
          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <label className="label">Email</label>
              <input className="input" type="email" required value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
            </div>
            <div>
              <label className="label">Password</label>
              <input className="input" type="password" required value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••" />
            </div>
            <button className="btn-primary w-full" disabled={busy}>
              <LogIn size={16} /> {busy ? "Logging in…" : "Login"}
            </button>
          </form>
          <p className="mt-5 text-center text-sm text-slate-400">
            New here? <Link to="/register" className="font-semibold text-accent">Create an account</Link>
          </p>
          <p className="mt-3 rounded-xl bg-white/5 p-3 text-center text-xs text-slate-400">
            Demo admin: admin@autogenius.ai / admin123
          </p>
        </div>
      </motion.div>
    </div>
  );
}
