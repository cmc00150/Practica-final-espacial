import { useState } from "react";
import { BASEMAPS } from "../config/basemaps";
import { MAP_COLORS } from "../config/mapStyle";
import type { BasemapId, LayerId, SuitabilityManifest } from "../types";
import { SuitabilityLegend } from "./SuitabilityLegend";
import "./LayerLegend.css";

type Symbol =
  | { kind: "dot"; fill: string; stroke: string }
  | { kind: "line"; color: string; casing?: string; dashed?: boolean };

interface Row {
  id: LayerId;
  label: string;
  symbol: Symbol;
}

function rows(overSuitability: boolean): Row[] {
  const c = MAP_COLORS;
  return [
    {
      id: "yacimientos", label: "Yacimientos",
      symbol: overSuitability
        ? { kind: "dot", fill: c.siteOnSuitability, stroke: c.siteOnSuitabilityStroke }
        : { kind: "dot", fill: c.sitePoint, stroke: c.sitePointStroke },
    },
    { id: "bic", label: "Protegidos BIC", symbol: { kind: "dot", fill: c.siteBic, stroke: c.siteBicStroke } },
    { id: "calzadas", label: "Calzadas romanas", symbol: { kind: "line", color: c.calzadas, casing: c.calzadasCasing } },
    {
      id: "vias_pecuarias", label: "Vías pecuarias",
      symbol: { kind: "line", color: c.viasPecuarias, casing: c.viasPecuariasCasing, dashed: true },
    },
    { id: "hidrografia", label: "Hidrografía", symbol: { kind: "line", color: c.hidrografia } },
    {
      id: "provincias", label: "Límites provinciales",
      symbol: { kind: "line", color: c.provincias, casing: c.provinciasHalo, dashed: true },
    },
  ];
}

/** Map symbol drawn with SVG so it matches the MapLibre paint. */
function LayerSymbol({ symbol }: { symbol: Symbol }) {
  if (symbol.kind === "dot") {
    return (
      <svg className="layer-symbol" viewBox="0 0 24 14" aria-hidden>
        <circle cx="12" cy="7" r="4.5" fill={symbol.fill} stroke={symbol.stroke} strokeWidth="1.2" />
      </svg>
    );
  }
  return (
    <svg className="layer-symbol" viewBox="0 0 24 14" aria-hidden>
      {symbol.casing && <line x1="2" y1="7" x2="22" y2="7" stroke={symbol.casing} strokeWidth="5" strokeLinecap="round" strokeOpacity="0.7" />}
      <line
        x1="2" y1="7" x2="22" y2="7" stroke={symbol.color} strokeWidth="2.4" strokeLinecap={symbol.dashed ? "butt" : "round"}
        strokeDasharray={symbol.dashed ? "4 2.5" : undefined}
      />
    </svg>
  );
}

interface Props {
  layers: Record<LayerId, boolean>;
  onToggle: (id: LayerId) => void;
  basemap: BasemapId;
  onBasemap: (id: BasemapId) => void;
  /** Suitability ramp, shown when the overlay is on. */
  ramp: SuitabilityManifest["rampa"] | null;
  rampLabel: string | null;
}

/** Floating window on the map: layer visibility, legend and basemap switch. */
export function LayerLegend({ layers, onToggle, basemap, onBasemap, ramp, rampLabel }: Props) {
  const [open, setOpen] = useState(true);

  return (
    <section className={`layer-legend ${open ? "is-open" : ""}`} aria-label="Capas y leyenda">
      <button
        type="button"
        className="layer-legend__toggle"
        aria-expanded={open}
        aria-controls="layer-legend-body"
        onClick={() => setOpen(!open)}
      >
        <span>Capas y leyenda</span>
        <span className="layer-legend__chevron" aria-hidden>▾</span>
      </button>

      {open && (
        <div id="layer-legend-body" className="layer-legend__body">
          <ul className="layer-legend__list">
            {rows(ramp !== null).map((r) => (
              <li key={r.id}>
                <label className={`layer-row ${layers[r.id] ? "" : "is-off"}`}>
                  <input type="checkbox" checked={layers[r.id]} onChange={() => onToggle(r.id)} />
                  <LayerSymbol symbol={r.symbol} />
                  <span>{r.label}</span>
                </label>
              </li>
            ))}
          </ul>

          {ramp && (
            <div className="layer-legend__ramp">
              <span className="layer-legend__title">Idoneidad{rampLabel ? ` · ${rampLabel}` : ""}</span>
              <SuitabilityLegend ramp={ramp} />
            </div>
          )}

          <div className="layer-legend__basemap">
            <span className="layer-legend__title">Mapa base</span>
            <div className="segmented" role="radiogroup" aria-label="Mapa base">
              {BASEMAPS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  role="radio"
                  aria-checked={basemap === b.id}
                  className={basemap === b.id ? "is-active" : ""}
                  onClick={() => onBasemap(b.id)}
                >
                  {b.id === "pnoa" ? "Ortofoto PNOA" : "IGN Base"}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
