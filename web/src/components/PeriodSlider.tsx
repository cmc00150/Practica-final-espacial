import { PERIODS } from "../config/periods";
import type { Period } from "../types";
import { Section } from "./Section";
import "./PeriodSlider.css";

interface Props {
  /** 0 = all periods, 1..8 = PERIODS[index - 1]. */
  index: number;
  onIndex: (index: number) => void;
  playing: boolean;
  onPlaying: (playing: boolean) => void;
  epochs: string[];
  onEpochs: (epochs: string[]) => void;
  count: number | null;
}

export function PeriodSlider({ index, onIndex, playing, onPlaying, epochs, onEpochs, count }: Props) {
  const period: Period | null = index > 0 ? PERIODS[index - 1] : null;
  const toggleEpoch = (id: string) =>
    onEpochs(epochs.includes(id) ? epochs.filter((e) => e !== id) : [...epochs, id]);

  return (
    <Section
      title="Periodo"
      aside={count !== null && <span className="badge">{count.toLocaleString("es-ES")} yacimientos</span>}
    >
      <div className="period-current">
        <button
          type="button"
          className="play-button"
          onClick={() => onPlaying(!playing)}
          aria-label={playing ? "Pausar animación" : "Reproducir animación por periodos"}
          title={playing ? "Pausar" : "Recorrer los periodos"}
        >
          {playing ? "❚❚" : "▶"}
        </button>
        <strong>{period ? period.label : "Todos los periodos"}</strong>
      </div>

      <input
        className="period-range"
        type="range"
        min={0}
        max={PERIODS.length}
        step={1}
        value={index}
        onChange={(e) => {
          onPlaying(false);
          onIndex(Number(e.target.value));
        }}
        aria-label="Periodo"
        aria-valuetext={period ? period.label : "Todos"}
        style={{ ["--progress" as string]: `${(index / PERIODS.length) * 100}%` }}
      />
      <ol className="period-ticks" aria-hidden>
        <li className={index === 0 ? "is-active" : ""} onClick={() => onIndex(0)}>Todos</li>
        {PERIODS.map((p, i) => (
          <li key={p.id} className={index === i + 1 ? "is-active" : ""} onClick={() => onIndex(i + 1)}>
            {p.short}
          </li>
        ))}
      </ol>

      {period && (
        <fieldset className="epoch-filter">
          <legend>Afinar por época {epochs.length > 0 && <button type="button" className="link-button" onClick={() => onEpochs([])}>quitar</button>}</legend>
          <div className="epoch-chips">
            {period.epochs.map((e) => (
              <button
                key={e.id}
                type="button"
                className={`chip ${epochs.includes(e.id) ? "is-active" : ""}`}
                aria-pressed={epochs.includes(e.id)}
                onClick={() => toggleEpoch(e.id)}
              >
                {e.label}
              </button>
            ))}
          </div>
        </fieldset>
      )}
    </Section>
  );
}
