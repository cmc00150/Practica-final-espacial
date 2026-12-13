import type { ImportanceFile, Period, SuitabilityManifest } from "../types";
import { Section } from "./Section";
import { VariableImportance } from "./VariableImportance";
import "./SuitabilityControls.css";

interface Props {
  manifest: SuitabilityManifest | null;
  period: Period;
  importance: ImportanceFile | null;
  visible: boolean;
  onVisible: (v: boolean) => void;
  opacity: number;
  onOpacity: (v: number) => void;
  hideKnown: boolean;
  onHideKnown: (v: boolean) => void;
}

/** Random Forest suitability for the selected period, plus its variable importance. */
export function SuitabilityControls(p: Props) {
  const entry = p.manifest?.periodos[p.period.id];
  const importanceRow = p.importance?.periodos.find((r) => r.id === p.period.id);

  return (
    <Section title="¿Terreno propicio para un yacimiento?">
      <p className="muted small suitability-intro">
        Idoneidad estimada por un modelo Random Forest a partir del terreno y las vías de comunicación.
      </p>
      {!entry ? (
        <p className="muted small">El mapa de {p.period.label} no está disponible.</p>
      ) : (
        <>
          <label className="switch">
            <input type="checkbox" checked={p.visible} onChange={(e) => p.onVisible(e.target.checked)} />
            <span className="switch__track" aria-hidden />
            Mostrar idoneidad
          </label>
          <div className={`suitability-body ${p.visible ? "" : "is-disabled"}`}>
            <label className="range-row">
              <span>Opacidad</span>
              <input
                type="range" min={0.1} max={1} step={0.05} value={p.opacity} disabled={!p.visible}
                onChange={(e) => p.onOpacity(Number(e.target.value))}
              />
              <output>{Math.round(p.opacity * 100)} %</output>
            </label>
            <label className="switch">
              <input type="checkbox" checked={p.hideKnown} disabled={!p.visible} onChange={(e) => p.onHideKnown(e.target.checked)} />
              <span className="switch__track" aria-hidden />
              Ocultar zonas con yacimientos conocidos
            </label>
          </div>
        </>
      )}
      {importanceRow && p.importance && (
        <VariableImportance periodId={p.period.id} variables={p.importance.variables} values={importanceRow.valores} metric={p.importance.metrica} />
      )}
    </Section>
  );
}
