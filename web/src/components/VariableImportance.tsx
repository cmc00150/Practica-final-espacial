import { GENERAL_NOTES, PERIOD_NOTES } from "../config/periodNotes";
import "./VariableImportance.css";

// Full names for the short variable codes of importancia.json.
const FULL_NAMES: Record<string, string> = {
  Agua: "Distancia al agua",
  Calzada: "Distancia a calzada",
  "Vía pec.": "Distancia a vía pecuaria",
  Altitud: "Altitud",
  "Pend.": "Pendiente",
  "N-S": "Orientación N-S",
  "E-O": "Orientación E-O",
  TPI: "TPI",
  TRI: "TRI",
};

interface Props {
  periodId: string;
  variables: string[];
  values: number[];
  metric: string;
}

/** Collapsible bar chart of the current period's importances, min-max normalised. */
export function VariableImportance({ periodId, variables, values, metric }: Props) {
  const note = PERIOD_NOTES[periodId];
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const bars = variables
    .map((v, i) => ({
      name: FULL_NAMES[v] ?? v,
      raw: values[i],
      rel: hi === lo ? 1 : (values[i] - lo) / (hi - lo),
    }))
    .sort((a, b) => b.rel - a.rel);
  const fmt = (v: number, digits: number) => v.toLocaleString("es-ES", { minimumFractionDigits: digits, maximumFractionDigits: digits });

  return (
    <details className="importance">
      <summary>Importancia de las variables</summary>
      <ul className="importance__bars">
        {bars.map((b) => (
          <li key={b.name} title={`${b.name}: ${fmt(b.raw, 2)} (${metric})`}>
            <span className="importance__label">{b.name}</span>
            <span className="importance__track">
              <span className="importance__fill" style={{ width: `${Math.max(b.rel * 100, 1.5)}%` }} />
            </span>
            <span className="importance__value">{fmt(b.rel, 2)}</span>
          </li>
        ))}
      </ul>
      <p className="muted small importance__note">
        Valores relativos dentro del periodo (min-max: 1 = la más importante, 0 = la menos).
      </p>

      <div className="importance__notes">
        {note && (
          <>
            <h3>Lo que los diferencia</h3>
            <p><strong>{note.title}.</strong> {note.text}</p>
          </>
        )}
        <h3>Por qué unas zonas están más marcadas que otras</h3>
        <ul>
          {GENERAL_NOTES.map((n) => (
            <li key={n.title}><strong>{n.title}.</strong> {n.text}</li>
          ))}
        </ul>
      </div>
    </details>
  );
}
