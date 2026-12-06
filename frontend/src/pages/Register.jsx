import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { UserPlus } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { getErrorMessage } from "../services/api";
import { useToast } from "../context/ToastContext.jsx";

export default function Register() {
  const { register } = useAuth();
  const { toast } = useToast();
  const nav = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      toast("Passwords do not match", "error");
      return;
    }
    if (form.password.length < 6) {
      toast("Password must be at least 6 characters", "error");
      return;
    }
    setBusy(true);
    try {
      await register(form.name, form.email, form.password);
      toast("Account created. Welcome to AutoGenius AI!", "success");
      nav("/dashboard");
    } catch (err) {
      toast(getErrorMessage(err, "Registration failed"), "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-20">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full">
        <div className="card p-8">
          <h1 className="text-center font-display text-2xl font-bold">Create your account</h1>
          <p className="mt-1 text-center text-sm text-slate-400">
            Save favourites and track your recommendation history
          </p>
          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <label className="label">Full name</label>
              <input className="input" required minLength={2} value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" />
            </div>
            <div>
              <label className="label">Email</label>
              <input className="input" type="email" required value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Password</label>
                <input className="input" type="password" required value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })} />
              </div>
              <div>
                <label className="label">Confirm</label>
                <input className="input" type="password" required value={form.confirm}
                  onChange={(e) => setForm({ ...form, confirm: e.target.value })} />
              </div>
            </div>
            <button className="btn-primary w-full" disabled={busy}>
              <UserPlus size={16} /> {busy ? "Creating…" : "Create account"}
            </button>
          </form>
          <p className="mt-5 text-center text-sm text-slate-400">
            Already registered? <Link to="/login" className="font-semibold text-accent">Login</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
