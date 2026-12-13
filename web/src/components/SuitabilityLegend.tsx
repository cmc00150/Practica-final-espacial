import type { SuitabilityManifest } from "../types";
import "./SuitabilityLegend.css";

/** Continuous 0-1 ramp, same stops as the QGIS style. */
export function SuitabilityLegend({ ramp }: { ramp: SuitabilityManifest["rampa"] }) {
  const gradient = ramp.map(([stop, color]) => `${color} ${stop * 100}%`).join(", ");
  return (
    <div className="ramp-legend">
      <div className="ramp-legend__bar" style={{ background: `linear-gradient(to right, ${gradient})` }} />
      <div className="ramp-legend__labels">
        <span>0 · baja</span>
        <span>0,5</span>
        <span>1 · alta</span>
      </div>
    </div>
  );
}
