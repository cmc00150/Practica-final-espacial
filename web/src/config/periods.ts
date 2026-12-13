import type { Epoch, Period } from "../types";

// Epoch fields of the site layer, grouped as in the report (table "periodos").
const E = (id: string, label: string): Epoch => ({ id, label });

export const PERIODS: Period[] = [
  {
    id: "paleolitico", field: "p_paleolitico", label: "Paleolítico", short: "Paleo.",
    epochs: [E("paleolitico_inferior", "Paleolítico inferior"), E("paleolitico_medio", "Paleolítico medio"),
      E("paleolitico_superior", "Paleolítico superior"), E("epipaleolitico", "Epipaleolítico")],
  },
  {
    id: "neolitico_calcolitico", field: "p_neolitico_calcolitico", label: "Neolítico-Calcolítico", short: "Neo.",
    epochs: [E("neolitico", "Neolítico"), E("calcolitico", "Calcolítico"), E("campaniforme", "Campaniforme")],
  },
  {
    id: "bronce", field: "p_bronce", label: "Edad del Bronce", short: "Bronce",
    epochs: [E("bronce_antiguo", "Bronce antiguo"), E("bronce_medio", "Bronce medio"), E("bronce_final", "Bronce final")],
  },
  {
    id: "hierro", field: "p_hierro", label: "Edad del Hierro", short: "Hierro",
    epochs: [E("hierro_i", "Hierro I"), E("hierro_ii", "Hierro II")],
  },
  {
    id: "romano", field: "p_romano", label: "Romano", short: "Roma",
    epochs: [E("romano_republicano", "Romano republicano"), E("romano_altoimperial", "Romano altoimperial"),
      E("tardorromano", "Tardorromano")],
  },
  {
    // Source field keeps its original typo.
    id: "altomedieval", field: "p_altomediaval", label: "Altomedieval", short: "Alto- med.",
    epochs: [E("visigodo", "Visigodo"), E("islamico", "Islámico"), E("altomedieval", "Altomedieval")],
  },
  {
    id: "medieval_cristiano", field: "p_mediaval_cristiano", label: "Medieval cristiano", short: "Med.",
    epochs: [E("plenomedieval_cristiano", "Plenomedieval cristiano"), E("bajomedieval_cristiano", "Bajomedieval cristiano")],
  },
  {
    id: "moderno", field: "p_moderno", label: "Moderno y contemporáneo", short: "Mod.",
    epochs: [E("moderno", "Moderno"), E("contemporaneo", "Contemporáneo"),
      E("contemporaneo_guerra_civil", "Guerra Civil")],
  },
];

// Epochs outside every modelled period; only shown in the popup.
export const OTHER_EPOCHS: Epoch[] = [E("indeterminado", "Indeterminado"), E("pendiente_adscripcion", "Pendiente de adscripción")];

export const ALL_EPOCHS: Epoch[] = [...PERIODS.flatMap((p) => p.epochs), ...OTHER_EPOCHS];

export const periodById = (id: string | null) => PERIODS.find((p) => p.id === id) ?? null;
