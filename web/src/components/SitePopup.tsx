import { ALL_EPOCHS, PERIODS } from "../config/periods";
import type { SiteProperties } from "../types";
import "./SitePopup.css";

const isTrue = (v: unknown) => v === true || v === 1 || v === "1" || v === "true";

function formatDate(value: unknown): string {
  if (value === null || value === undefined || value === "") return "";
  // Tiles carry dates as "YYYY/MM/DD"; build a local date to avoid UTC shifts.
  const m = /^(\d{4})[-/](\d{2})[-/](\d{2})/.exec(String(value));
  if (!m) return String(value);
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return d.toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });
}

/** Turns "BIENES INTEGRANTES DEL PATRIMONIO" into "Bienes integrantes del patrimonio". */
function sentenceCase(text: string) {
  const lower = text.toLocaleLowerCase("es-ES");
  return lower.charAt(0).toLocaleUpperCase("es-ES") + lower.slice(1);
}

interface Props {
  site: SiteProperties;
  pinned: boolean;
  onClose: () => void;
}

export function SitePopup({ site, pinned, onClose }: Props) {
  const epochs = ALL_EPOCHS.filter((e) => isTrue(site[e.id]));
  const periods = PERIODS.filter((p) => isTrue(site[p.field]));
  const bicDate = formatDate(site.f_proteccion);
  const url = typeof site.l_url_pweb === "string" && site.l_url_pweb.startsWith("http") ? site.l_url_pweb : null;
  const name = String(site.d_bien_denom ?? "").trim() || "Yacimiento sin denominación";

  return (
    <article className="site-popup__body">
      <header className="site-popup__head">
        <h3 className="site-popup__title">{name}</h3>
        {pinned && (
          <button type="button" className="site-popup__close" onClick={onClose} aria-label="Cerrar ficha">
            ×
          </button>
        )}
      </header>
      {site.d_categ_prot && <p className="site-popup__category">{sentenceCase(String(site.d_categ_prot))}</p>}

      <dl className="site-popup__facts">
        <dt>Periodos</dt>
        <dd>{periods.length ? periods.map((p) => p.label).join(" · ") : "Sin periodo asignado"}</dd>
        <dt>Épocas</dt>
        <dd className="site-popup__tags">
          {epochs.length ? epochs.map((e) => <span key={e.id} className="tag">{e.label}</span>) : "—"}
        </dd>
        <dt>BIC</dt>
        <dd>
          {bicDate ? (
            <span className="site-popup__bic is-bic">Sí, protegido desde el {bicDate}</span>
          ) : (
            <span className="site-popup__bic">No</span>
          )}
        </dd>
      </dl>

      <footer className="site-popup__foot">
        {url ? (
          <a href={url} target="_blank" rel="noopener noreferrer">Ficha de la Junta ↗</a>
        ) : (
          <span className="muted">Sin ficha enlazada</span>
        )}
      </footer>
    </article>
  );
}
