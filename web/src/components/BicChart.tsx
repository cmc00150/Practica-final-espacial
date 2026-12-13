import type { SiteCounts, StatsFile } from "../types";
import { Section } from "./Section";
import "./BicChart.css";

interface Props {
  stats: StatsFile | null;
  /** Counts for the selected period or epochs; null means "Todos". */
  selection: SiteCounts | null;
  /** Number of refined epochs behind the selection (0 = whole period). */
  refined: number;
  onlyBic: boolean;
  onOnlyBic: (v: boolean) => void;
  onSelect: (periodId: string) => void;
}

const pct = (v: number) => v.toLocaleString("es-ES", { maximumFractionDigits: 1 });
const num = (v: number) => v.toLocaleString("es-ES", { useGrouping: "always" });

/** BIC protection share: one figure for a selection, CSS bars per period for "Todos". */
export function BicChart({ stats, selection, refined, onlyBic, onOnlyBic, onSelect }: Props) {
  if (!stats) return null;
  const overall = stats.periodos[0];
  const current = selection ?? overall;
  const rows = stats.periodos.slice(1);
  const max = Math.max(...rows.map((r) => r.porcentaje), 1);

  return (
    <Section title="Protección BIC">
      <p className="bic-acronym muted small">Bien de Interés Cultural</p>
      <p className="bic-headline">
        <span className="bic-headline__value">{pct(current.porcentaje)} %</span>
        <span className="bic-headline__text">
          {num(current.bic)} de {num(current.total)} yacimientos{refined === 1 ? " de la época elegida" : refined > 1 ? " de las épocas elegidas" : ""} son BIC
        </span>
      </p>

      <label className="switch">
        <input type="checkbox" checked={onlyBic} onChange={(e) => onOnlyBic(e.target.checked)} />
        <span className="switch__track" aria-hidden />
        Mostrar solo BIC
      </label>

      {!selection && (
        <ul className="bic-bars" aria-label="Porcentaje de yacimientos BIC por periodo">
          {rows.map((r) => (
            <li key={r.id}>
              <button type="button" onClick={() => onSelect(r.id)} title={`${num(r.bic)} BIC de ${num(r.total)}`}>
                <span className="bic-bars__label">{r.etiqueta}</span>
                <span className="bic-bars__track">
                  <span className="bic-bars__fill" style={{ width: `${(r.porcentaje / max) * 100}%` }} />
                </span>
                <span className="bic-bars__value">{pct(r.porcentaje)} %</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
