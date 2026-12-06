import { useState } from "react";
import { motion } from "framer-motion";
import { getVehicleImage, FALLBACK_IMAGE } from "../services/images";

/**
 * Lazy, fade-in vehicle image with graceful degradation:
 * exact photo -> category photo -> inline SVG fallback.
 */
export default function VehicleImage({ vehicle, className = "", imgClassName = "", src, alt }) {
  const [state, setState] = useState(0); // 0 primary, 1 fallback
  const url = src || getVehicleImage(vehicle);
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <motion.img
        initial={{ opacity: 0, scale: 1.04 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        src={state === 0 ? url : FALLBACK_IMAGE}
        alt={alt || `${vehicle?.brand || "Vehicle"} ${vehicle?.model || ""}`}
        loading="lazy"
        decoding="async"
        onError={() => state === 0 && setState(1)}
        className={`h-full w-full object-cover ${imgClassName}`}
      />
    </div>
  );
}
