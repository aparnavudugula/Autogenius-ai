import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Fuel, Gauge, Users, Zap, Wrench } from "lucide-react";
import { fmtPrice, fuelUnit } from "../services/api";
import VehicleImage from "./VehicleImage.jsx";

export default function VehicleCard({ vehicle, matchScore, onCompare, compared }) {
  const v = vehicle;
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="card group overflow-hidden transition hover:-translate-y-1 hover:border-accent/40 hover:shadow-[0_20px_50px_-15px_rgba(47,107,255,0.45)]"
    >
      <div className="relative h-44 overflow-hidden">
        <VehicleImage
          vehicle={v}
          className="h-44"
          imgClassName="transition-transform duration-700 group-hover:scale-110"
        />
        {/* legibility + premium tint overlay */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/20 to-transparent" />
        <span className="tag absolute left-3 top-3 bg-navy-950/70 backdrop-blur">{v.vehicle_type}</span>
        {matchScore != null && (
          <span className="absolute right-3 top-3 rounded-full bg-gradient-to-r from-accent to-purple-500 px-2.5 py-1 text-xs font-bold text-white shadow-lg">
            {matchScore}% match
          </span>
        )}
        <div className="absolute bottom-2.5 left-3 right-3">
          <p className="font-display text-lg font-bold text-white drop-shadow">{v.brand} {v.model}</p>
          <p className="text-xs text-slate-300 drop-shadow">{v.estimated === "Y" ? "Estimated specs" : "Verified specs"}</p>
        </div>
      </div>

      <div className="space-y-3 p-4">
        <div className="flex items-center justify-between">
          <p className="font-display text-xl font-bold text-white">{fmtPrice(v.price)}</p>
          <span className="tag">
            {v.fuel_type === "Electric" ? <Zap size={12} className="text-lime-400" /> : <Fuel size={12} />}
            {v.fuel_type}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs text-slate-400">
          <span className="flex items-center gap-1.5">
            <Gauge size={13} className="text-accent" /> {v.mileage} {fuelUnit(v.fuel_type)}
          </span>
          <span className="flex items-center gap-1.5">
            <Users size={13} className="text-accent" /> {v.seating_capacity} seats
          </span>
          <span className="flex items-center gap-1.5">
            <Zap size={13} className="text-accent" /> {v.max_speed} km/h
          </span>
          <span className="flex items-center gap-1.5">
            <Wrench size={13} className="text-accent" /> {fmtPrice(v.maintenance_cost)}/yr
          </span>
        </div>
        {v.estimated === "Y" && (
          <p className="text-[11px] text-amber-500/80">Estimated specifications (sample data)</p>
        )}
        <div className="flex gap-2 pt-1">
          <Link to={`/vehicles/${v.id}`} className="btn-primary flex-1 !py-2 text-xs">
            View Details
          </Link>
          <button
            onClick={() => onCompare && onCompare(v)}
            className={`btn-ghost !px-3 !py-2 text-xs ${compared ? "!border-accent !text-accent" : ""}`}
            title="Add to comparison"
          >
            {compared ? "Added" : "Compare"}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
