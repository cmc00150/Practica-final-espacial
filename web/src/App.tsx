import { useCallback, useMemo, useState } from "react";

import { BicChart } from "./components/BicChart";
import { LayerLegend } from "./components/LayerLegend";
import { MapView } from "./components/MapView";
import { PeriodSlider } from "./components/PeriodSlider";
import { SuitabilityControls } from "./components/SuitabilityControls";
import { BASEMAPS } from "./config/basemaps";
import { MAP_PAINT } from "./config/mapStyle";
import { PERIODS } from "./config/periods";
import { readHashState, useHashWriter } from "./hooks/useHashState";
import { usePlayback } from "./hooks/usePlayback";
import { useViewerData } from "./hooks/useViewerData";
import type { BasemapId, LayerId } from "./types";
import "./App.css";

const LAYER_IDS: LayerId[] = ["yacimientos", "bic", "calzadas", "vias_pecuarias", "hidrografia", "provincias"];
const PLAY_INTERVAL_MS = 2200;

export default function App() {
  const initial = useMemo(readHashState, []);
  const data = useViewerData();

  const [basemap, setBasemap] = useState<BasemapId>(
    BASEMAPS.some((b) => b.id === initial.mapa) ? (initial.mapa as BasemapId) : "pnoa",
  );
  const [layers, setLayers] = useState<Record<LayerId, boolean>>(
    () => Object.fromEntries(LAYER_IDS.map((id) => [id, !initial.ocultas.includes(id)])) as Record<LayerId, boolean>,
  );
  const [periodIndex, setPeriodIndex] = useState(() => PERIODS.findIndex((p) => p.id === initial.periodo) + 1);
  const [epochs, setEpochs] = useState<string[]>(initial.epocas);
  const [playing, setPlaying] = useState(false);
  const [showSuitability, setShowSuitability] = useState(initial.idoneidad);
  const [opacity, setOpacity] = useState(initial.opacidad ?? MAP_PAINT.suitabilityDefaultOpacity);
  const [hideKnown, setHideKnown] = useState(initial.ocultar);
  const [view, setView] = useState<string | null>(null);

  const period = periodIndex > 0 ? PERIODS[periodIndex - 1] : null;
  const [onlyBic, setOnlyBic] = useState(initial.soloBic);
  const validEpochs = period ? epochs.filter((e) => period.epochs.some((pe) => pe.id === e)) : [];
  const suitabilityEntry =
    showSuitability && period && data.suitability ? data.suitability.periodos[period.id] ?? null : null;

  const selectPeriod = useCallback((index: number) => {
    setPeriodIndex(index);
    setEpochs([]);
  }, []);
  // Playback cycles through the eight periods (skips "Todos").
  const step = useCallback(() => selectPeriod((periodIndex % PERIODS.length) + 1), [periodIndex, selectPeriod]);
  usePlayback(playing, step, PLAY_INTERVAL_MS);

  useHashWriter({
    periodo: period?.id ?? null,
    epocas: validEpochs.join(",") || null,
    mapa: basemap === "pnoa" ? null : basemap,
    ocultas: LAYER_IDS.filter((id) => !layers[id]).join(",") || null,
    idoneidad: showSuitability ? "1" : null,
    ocultar: hideKnown ? "1" : null,
    bic: onlyBic ? "1" : null,
    opacidad: opacity === MAP_PAINT.suitabilityDefaultOpacity ? null : String(opacity),
    vista: view,
  });

  // Counts for the current selection: period, or the refined epochs (OR).
  const statsId = period?.id ?? "todos";
  const selectionCounts =
    validEpochs.length > 0
      ? data.stats?.epocas?.[[...validEpochs].sort().join(",")] ?? null
      : data.stats?.periodos.find((r) => r.id === statsId) ?? null;

  return (
    <div className="app">
      <aside className="sidebar">
        <header className="brand">
          <p className="brand__kicker">Castilla y León · Patrimonio arqueológico</p>
          <h1 className="brand__title">Yacimientos e idoneidad</h1>
          <p className="brand__lede">
            {data.stats ? data.stats.periodos[0].total.toLocaleString("es-ES") : "—"} yacimientos inventariados y
            un modelo Random Forest por periodo.
          </p>
        </header>

        <PeriodSlider
          index={periodIndex}
          onIndex={selectPeriod}
          playing={playing}
          onPlaying={setPlaying}
          epochs={validEpochs}
          onEpochs={setEpochs}
          count={selectionCounts?.total ?? null}
        />
        <BicChart
          stats={data.stats}
          selection={period ? selectionCounts : null}
          refined={validEpochs.length}
          onlyBic={onlyBic}
          onOnlyBic={setOnlyBic}
          onSelect={(id) => selectPeriod(PERIODS.findIndex((p) => p.id === id) + 1)}
        />
        {period && (
          <SuitabilityControls
            manifest={data.suitability}
            period={period}
            importance={data.importance}
            visible={showSuitability}
            onVisible={setShowSuitability}
            opacity={opacity}
            onOpacity={setOpacity}
            hideKnown={hideKnown}
            onHideKnown={setHideKnown}
          />
        )}

        <footer className="sidebar__foot muted small">
          Fuentes: Junta de Castilla y León, IGN, MITECO. Proyecto de Sistemas de Información Espacial.
        </footer>
      </aside>

      <main className="map-area">
        <MapView
          basemap={basemap}
          layers={layers}
          onlyBic={onlyBic}
          period={period}
          epochs={validEpochs}
          suitability={suitabilityEntry}
          suitabilityOpacity={opacity}
          hideKnown={hideKnown}
          initialView={initial.vista}
          onViewChange={setView}
        />
        <div className="map-overlay-title" aria-live="polite">
          <span className="map-overlay-title__period">{period ? period.label : "Todos los periodos"}</span>
          {suitabilityEntry && <span className="map-overlay-title__sub">Idoneidad{hideKnown ? " · sin zonas conocidas" : ""}</span>}
        </div>
        <LayerLegend
          layers={layers}
          onToggle={(id) => setLayers((l) => ({ ...l, [id]: !l[id] }))}
          basemap={basemap}
          onBasemap={setBasemap}
          ramp={suitabilityEntry && data.suitability ? data.suitability.rampa : null}
          rampLabel={period?.label ?? null}
        />
      </main>
    </div>
  );
}
