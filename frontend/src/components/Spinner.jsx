import { motion } from "framer-motion";
import { Car } from "lucide-react";

export default function Spinner({ label = "Loading" }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4">
      <motion.div
        animate={{ x: [-8, 8, -8] }}
        transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut" }}
        className="flex h-16 w-16 items-center justify-center rounded-2xl bg-accent/20"
      >
        <Car size={30} className="text-accent" />
      </motion.div>
      <p className="text-sm font-medium text-slate-400">{label}…</p>
    </div>
  );
}
