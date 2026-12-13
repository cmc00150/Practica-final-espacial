export interface Epoch {
  id: string;
  label: string;
}

export interface Period {
  /** Raster/suitability id, e.g. "altomedieval". */
  id: string;
  /** Site attribute (0/1), original spelling kept. */
  field: string;
  label: string;
  short: string;
  epochs: Epoch[];
}

export type BasemapId = "pnoa" | "ign";

export type ContextLayerId = "provincias" | "hidrografia" | "vias_pecuarias" | "calzadas";

/** Toggleable map layers: site classes plus context layers. */
export type LayerId = "yacimientos" | "bic" | ContextLayerId;

export interface SuitabilityEntry {
  etiqueta: string;
  imagen: string;
  imagen_sin_conocidos: string;
  /** Top-left, top-right, bottom-right, bottom-left (lon, lat). */
  esquinas: [[number, number], [number, number], [number, number], [number, number]];
  celdas_ocultadas: number;
}

export interface SuitabilityManifest {
  rango: [number, number];
  rampa: [number, string][];
  periodos: Record<string, SuitabilityEntry>;
}

export interface PeriodStats {
  id: string;
  etiqueta: string;
  total: number;
  bic: number;
  porcentaje: number;
}

export interface SiteCounts {
  total: number;
  bic: number;
  porcentaje: number;
}

export interface StatsFile {
  periodos: PeriodStats[];
  /** Counts for every epoch combination, keyed by sorted epoch ids joined by ",". */
  epocas?: Record<string, SiteCounts>;
}

export interface ImportanceFile {
  variables: string[];
  metrica: string;
  periodos: { id: string; etiqueta: string; valores: number[] }[];
}

export interface ViewerData {
  suitability: SuitabilityManifest | null;
  stats: StatsFile | null;
  importance: ImportanceFile | null;
}

/** Attributes of a site feature as delivered by the vector tiles. */
export type SiteProperties = Record<string, string | number | boolean | null | undefined>;
