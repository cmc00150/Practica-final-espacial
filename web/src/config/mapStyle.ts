// Every map paint value lives here so the look can be tuned in one place.
// Keep it in tune with src/styles/theme.css.

export const MAP_COLORS = {
  site: "#f6d58e",            // site fill at high zoom
  siteOutline: "#5a2d12",
  sitePoint: "#f2b84b",       // low-zoom circles
  sitePointStroke: "#3b1d0c",
  // Sites drawn over the suitability ramp (Magma: dark purple to pale yellow).
  // Cyan with a dark ring stays visible on both ends of the ramp.
  siteOnSuitability: "#3fd6cf",
  siteOnSuitabilityStroke: "#0d0a1a",
  siteBic: "#c0392b",         // BIC-protected sites (stroke / point)
  siteBicStroke: "#fff1dc",   // light ring so BIC points read over red roads
  siteHighlight: "#ffffff",
  provincias: "#f4ead8",
  provinciasHalo: "#2b1a10",
  hidrografia: "#6fb6d9",
  viasPecuarias: "#ecd75a",
  viasPecuariasCasing: "#2b1a10",
  calzadas: "#e8663d",
  calzadasCasing: "#2b1a10",
} as const;

export const MAP_PAINT = {
  basemap: {
    // Slightly dimmed and desaturated so sites stand out.
    pnoa: { saturation: -0.45, brightnessMax: 0.78, contrast: -0.05 },
    ign: { saturation: -0.6, brightnessMax: 0.95, contrast: -0.1 },
  },
  sitePointRadius: [5, 1.1, 7, 1.8, 9, 3, 10, 4] as number[], // zoom, radius pairs
  bicPointScale: 1.7,         // BIC points are this much larger
  siteFillOpacity: 0.55,
  suitabilityDefaultOpacity: 0.7,
} as const;

// Initial view: Castilla y León bounding box (lon/lat).
export const CYL_BOUNDS: [[number, number], [number, number]] = [[-7.1, 40.05], [-1.75, 43.25]];

// Two archives: MapLibre overzooms each one past its own max zoom.
export const PMTILES = {
  yacimientos: "datos/yacimientos.pmtiles", // z5-13
  contexto: "datos/contexto.pmtiles",       // z4-12
} as const;
