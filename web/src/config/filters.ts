import type { FilterSpecification } from "maplibre-gl";
import type { Period } from "../types";

const IS_BIC = ["has", "f_proteccion"];

/**
 * MapLibre filter for the site layers: selected period/epochs combined with
 * the visibility of the two site classes (non-BIC and BIC-protected).
 * Returns null when no site class is visible.
 */
export function siteFilter(
  period: Period | null,
  epochs: string[],
  showSites: boolean,
  showBic: boolean,
): FilterSpecification | null {
  if (!showSites && !showBic) return null;
  const parts: unknown[] = [];
  if (period) {
    parts.push(
      epochs.length === 0
        ? ["to-boolean", ["get", period.field]]
        : ["any", ...epochs.map((e) => ["to-boolean", ["get", e]])],
    );
  }
  if (!showSites) parts.push(IS_BIC);
  if (!showBic) parts.push(["!", IS_BIC]);
  return ["all", ...parts] as FilterSpecification;
}
