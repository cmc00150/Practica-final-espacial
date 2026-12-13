import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import maplibregl, {
  type GeoJSONFeature,
  type ImageSource,
  type LngLatLike,
  type StyleSpecification,
} from "maplibre-gl";
import { Protocol } from "pmtiles";
import "maplibre-gl/dist/maplibre-gl.css";

import { BASEMAPS } from "../config/basemaps";
import { siteFilter } from "../config/filters";
import { CYL_BOUNDS, MAP_COLORS, MAP_PAINT, PMTILES } from "../config/mapStyle";
import type { BasemapId, ContextLayerId, LayerId, Period, SiteProperties, SuitabilityEntry } from "../types";
import { SitePopup } from "./SitePopup";
import "./MapView.css";

// Register the pmtiles:// protocol once for the whole app.
const protocol = new Protocol();
maplibregl.addProtocol("pmtiles", protocol.tile);

const SITE_LAYERS = ["sitios-punto", "sitios-relleno"];
/** Click/hover tolerance around the cursor, in pixels. */
const HIT_TOLERANCE_PX = 8;

const CONTEXT_LAYERS: Record<ContextLayerId, string[]> = {
  provincias: ["provincias-halo", "provincias"],
  hidrografia: ["hidrografia"],
  vias_pecuarias: ["vias-pecuarias-borde", "vias-pecuarias"],
  calzadas: ["calzadas-borde", "calzadas"],
};

/** Transparent 1x1 PNG used while no suitability image is selected. */
const EMPTY_IMAGE =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";

interface Props {
  basemap: BasemapId;
  layers: Record<LayerId, boolean>;
  /** Show only BIC-protected sites (on top of the period filter). */
  onlyBic: boolean;
  period: Period | null;
  epochs: string[];
  suitability: SuitabilityEntry | null;
  suitabilityOpacity: number;
  hideKnown: boolean;
  initialView: { zoom: number; center: [number, number] } | null;
  onViewChange: (view: string) => void;
}

interface PopupState {
  props: SiteProperties;
  lngLat: [number, number];
  pinned: boolean;
}

function absoluteUrl(path: string) {
  return new URL(path, window.location.href).href;
}

function buildStyle(): StyleSpecification {
  const basemapSources = Object.fromEntries(
    BASEMAPS.map((b) => [
      `base-${b.id}`,
      { type: "raster" as const, tiles: [b.tiles], tileSize: 256, maxzoom: b.maxzoom, attribution: b.attribution },
    ]),
  );
  const basemapLayers = BASEMAPS.map((b) => {
    const p = MAP_PAINT.basemap[b.id];
    return {
      id: `base-${b.id}`,
      type: "raster" as const,
      source: `base-${b.id}`,
      layout: { visibility: "none" as const },
      paint: {
        "raster-saturation": p.saturation,
        "raster-brightness-max": p.brightnessMax,
        "raster-contrast": p.contrast,
      },
    };
  });
  const c = MAP_COLORS;
  const v = "contexto";
  const y = "yacimientos";
  return {
    version: 8,
    sources: {
      ...basemapSources,
      yacimientos: {
        type: "vector",
        url: `pmtiles://${absoluteUrl(PMTILES.yacimientos)}`,
        attribution: "Junta de Castilla y León · elaboración propia",
      },
      contexto: {
        type: "vector",
        url: `pmtiles://${absoluteUrl(PMTILES.contexto)}`,
        attribution: "MITECO · IGN",
      },
      idoneidad: {
        type: "image",
        url: EMPTY_IMAGE,
        coordinates: [
          [CYL_BOUNDS[0][0], CYL_BOUNDS[1][1]],
          [CYL_BOUNDS[1][0], CYL_BOUNDS[1][1]],
          [CYL_BOUNDS[1][0], CYL_BOUNDS[0][1]],
          [CYL_BOUNDS[0][0], CYL_BOUNDS[0][1]],
        ],
      },
    },
    layers: [
      { id: "fondo", type: "background", paint: { "background-color": "#1e1712" } },
      ...basemapLayers,
      {
        id: "idoneidad",
        type: "raster",
        source: "idoneidad",
        layout: { visibility: "none" },
        paint: { "raster-opacity": MAP_PAINT.suitabilityDefaultOpacity, "raster-fade-duration": 0, "raster-resampling": "nearest" },
      },
      {
        id: "hidrografia", type: "line", source: v, "source-layer": "hidrografia",
        // Main rivers (lower category code) first; the whole network appears when zooming in.
        filter: ["any", ["<=", ["to-number", ["coalesce", ["get", "categoria"], "9"]], 3], [">=", ["zoom"], 9]],
        paint: {
          "line-color": c.hidrografia,
          "line-width": ["interpolate", ["linear"], ["zoom"], 6, 0.8, 10, 1.4, 14, 2.6, 17, 4],
          "line-opacity": 0.9,
        },
      },
      {
        id: "vias-pecuarias-borde", type: "line", source: v, "source-layer": "vias_pecuarias",
        paint: {
          "line-color": c.viasPecuariasCasing,
          "line-width": ["interpolate", ["linear"], ["zoom"], 6, 1.6, 12, 3.2, 15, 5, 17, 7],
          "line-opacity": 0.45,
        },
      },
      {
        id: "vias-pecuarias", type: "line", source: v, "source-layer": "vias_pecuarias",
        paint: {
          "line-color": c.viasPecuarias,
          "line-width": ["interpolate", ["linear"], ["zoom"], 6, 0.7, 12, 1.6, 15, 2.6, 17, 3.6],
          "line-dasharray": [3, 1.5],
          "line-opacity": 0.95,
        },
      },
      {
        id: "calzadas-borde", type: "line", source: v, "source-layer": "calzadas",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": c.calzadasCasing, "line-width": ["interpolate", ["linear"], ["zoom"], 5, 2.2, 12, 4.5, 15, 7, 17, 10], "line-opacity": 0.7 },
      },
      {
        id: "calzadas", type: "line", source: v, "source-layer": "calzadas",
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": c.calzadas, "line-width": ["interpolate", ["linear"], ["zoom"], 5, 1.1, 12, 2.5, 15, 4, 17, 6] },
      },
      {
        id: "provincias-halo", type: "line", source: v, "source-layer": "provincias",
        paint: { "line-color": c.provinciasHalo, "line-width": 3.2, "line-opacity": 0.55 },
      },
      {
        id: "provincias", type: "line", source: v, "source-layer": "provincias",
        paint: { "line-color": c.provincias, "line-width": 1.2, "line-dasharray": [4, 2] },
      },
      {
        id: "sitios-relleno", type: "fill", source: y, "source-layer": "yacimientos", minzoom: 10,
        paint: { "fill-color": c.site, "fill-opacity": MAP_PAINT.siteFillOpacity },
      },
      {
        id: "sitios-borde", type: "line", source: y, "source-layer": "yacimientos", minzoom: 10,
        paint: {
          "line-color": ["case", ["has", "f_proteccion"], c.siteBic, c.siteOutline],
          "line-width": ["case", ["has", "f_proteccion"], 2.2, 1.1],
        },
      },
      {
        id: "sitios-punto", type: "circle", source: y, "source-layer": "yacimientos_pt", maxzoom: 10,
        paint: {
          "circle-color": ["case", ["has", "f_proteccion"], c.siteBic, c.sitePoint],
          "circle-radius": pointRadius(),
          "circle-stroke-color": ["case", ["has", "f_proteccion"], c.siteBicStroke, c.sitePointStroke],
          "circle-stroke-width": ["interpolate", ["linear"], ["zoom"], 5, 0.3, 9, 0.8],
          "circle-opacity": 0.9,
        },
      },
      {
        id: "sitio-resaltado-punto", type: "circle", source: y, "source-layer": "yacimientos_pt", maxzoom: 10,
        filter: ["==", ["get", "id"], -1],
        paint: { "circle-color": "rgba(0,0,0,0)", "circle-radius": 9, "circle-stroke-color": c.siteHighlight, "circle-stroke-width": 2.5 },
      },
      {
        id: "sitio-resaltado", type: "line", source: y, "source-layer": "yacimientos", minzoom: 10,
        filter: ["==", ["get", "id"], -1],
        paint: { "line-color": c.siteHighlight, "line-width": 3 },
      },
    ],
  } as StyleSpecification;
}

/** Zoom-interpolated circle radius; BIC sites are drawn larger so they stand out. */
function pointRadius() {
  const r = MAP_PAINT.sitePointRadius;
  const stops: unknown[] = [];
  for (let i = 0; i < r.length; i += 2) {
    stops.push(r[i], ["case", ["has", "f_proteccion"], r[i + 1] * MAP_PAINT.bicPointScale, r[i + 1]]);
  }
  return ["interpolate", ["linear"], ["zoom"], ...stops];
}

/** Point inside the site to anchor the popup: point geometry or polygon bbox centre. */
function anchorOf(feature: GeoJSONFeature, fallback: maplibregl.LngLat): [number, number] {
  const g = feature.geometry;
  if (g.type === "Point") return g.coordinates as [number, number];
  const coords: number[][] =
    g.type === "Polygon" ? g.coordinates.flat() : g.type === "MultiPolygon" ? g.coordinates.flat(2) : [];
  if (!coords.length) return [fallback.lng, fallback.lat];
  let [minX, minY, maxX, maxY] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [x, y] of coords) {
    minX = Math.min(minX, x); maxX = Math.max(maxX, x);
    minY = Math.min(minY, y); maxY = Math.max(maxY, y);
  }
  return [(minX + maxX) / 2, (minY + maxY) / 2];
}

export function MapView(props: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const popupRef = useRef<maplibregl.Popup | null>(null);
  const popupNode = useRef<HTMLDivElement>(document.createElement("div"));
  const pinnedRef = useRef(false);
  const viewChange = useRef(props.onViewChange);
  viewChange.current = props.onViewChange;
  const [ready, setReady] = useState(false);
  const [popup, setPopup] = useState<PopupState | null>(null);

  // Create the map once.
  useEffect(() => {
    const map = new maplibregl.Map({
      container: containerRef.current!,
      style: buildStyle(),
      ...(props.initialView ?? { bounds: CYL_BOUNDS, fitBoundsOptions: { padding: 24 } }),
      maxZoom: 18,
      attributionControl: { compact: true },
    });
    mapRef.current = map;
    // Top-right is taken by the layer/legend window.
    map.addControl(new maplibregl.NavigationControl({ visualizePitch: false }), "bottom-right");
    map.addControl(new maplibregl.ScaleControl({ unit: "metric" }), "bottom-right");
    map.on("load", () => setReady(true));
    map.on("moveend", () => {
      const c = map.getCenter();
      viewChange.current(`${map.getZoom().toFixed(2)}/${c.lat.toFixed(4)}/${c.lng.toFixed(4)}`);
    });

    const popupInstance = new maplibregl.Popup({
      closeButton: false, closeOnClick: false, maxWidth: "340px", offset: 10, className: "site-popup",
    }).setDOMContent(popupNode.current);
    popupRef.current = popupInstance;

    /**
     * Site under the cursor. Points are only a few pixels wide at low zoom, so
     * the query uses a tolerance box and keeps the site closest to the cursor;
     * a polygon hit exactly under the cursor wins.
     */
    const siteAt = (point: maplibregl.Point): GeoJSONFeature | null => {
      const layers = SITE_LAYERS.filter((l) => map.getLayer(l));
      const exact = map.queryRenderedFeatures(point, { layers });
      if (exact.length) return exact[0];
      const t = HIT_TOLERANCE_PX;
      const near = map.queryRenderedFeatures(
        [[point.x - t, point.y - t], [point.x + t, point.y + t]], { layers },
      );
      let best: GeoJSONFeature | null = null;
      let bestDist = Infinity;
      for (const f of near) {
        const p = map.project(anchorOf(f, map.unproject(point)));
        const d = Math.hypot(p.x - point.x, p.y - point.y);
        if (d < bestDist) { bestDist = d; best = f; }
      }
      return best;
    };

    // Hover only hints that the site is clickable; the card opens on click.
    map.on("mousemove", (e) => {
      map.getCanvas().style.cursor = siteAt(e.point) ? "pointer" : "";
    });
    map.on("click", (e) => {
      const f = siteAt(e.point);
      if (f) {
        pinnedRef.current = true;
        setPopup({ props: f.properties as SiteProperties, lngLat: anchorOf(f, e.lngLat), pinned: true });
      } else {
        // Clicking empty map closes the card.
        pinnedRef.current = false;
        setPopup(null);
      }
    });

    return () => {
      popupInstance.remove();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Popup placement and highlight follow the popup state.
  useEffect(() => {
    const map = mapRef.current;
    const p = popupRef.current;
    if (!map || !p || !ready) return;
    const id = popup ? Number(popup.props.id) : -1;
    map.setFilter("sitio-resaltado", ["==", ["get", "id"], id]);
    map.setFilter("sitio-resaltado-punto", ["==", ["get", "id"], id]);
    if (popup) {
      p.setLngLat(popup.lngLat as LngLatLike);
      if (!p.isOpen()) p.addTo(map);
      p.getElement()?.classList.toggle("is-pinned", popup.pinned);
    } else {
      p.remove();
    }
  }, [popup, ready]);

  // Basemap switch.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    for (const b of BASEMAPS) map.setLayoutProperty(`base-${b.id}`, "visibility", b.id === props.basemap ? "visible" : "none");
  }, [props.basemap, ready]);

  // Context layer toggles.
  const { layers } = props;
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    for (const [key, ids] of Object.entries(CONTEXT_LAYERS)) {
      const on = layers[key as ContextLayerId];
      for (const id of ids) map.setLayoutProperty(id, "visibility", on ? "visible" : "none");
    }
  }, [layers, ready]);

  // Period / epoch filter and site-class toggles on the site layers.
  const showSites = layers.yacimientos && !props.onlyBic;
  const showBic = layers.bic;
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    const filter = siteFilter(props.period, props.epochs, showSites, showBic);
    for (const id of ["sitios-punto", "sitios-relleno", "sitios-borde"]) {
      map.setLayoutProperty(id, "visibility", filter ? "visible" : "none");
      if (filter) map.setFilter(id, filter);
    }
  }, [props.period, props.epochs, showSites, showBic, ready]);

  // Suitability overlay.
  const { suitability, hideKnown, suitabilityOpacity } = props;
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    if (!suitability) {
      map.setLayoutProperty("idoneidad", "visibility", "none");
      return;
    }
    const src = map.getSource("idoneidad") as ImageSource;
    src.updateImage({
      url: absoluteUrl(hideKnown ? suitability.imagen_sin_conocidos : suitability.imagen),
      coordinates: suitability.esquinas,
    });
    map.setLayoutProperty("idoneidad", "visibility", "visible");
  }, [suitability, hideKnown, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    map.setPaintProperty("idoneidad", "raster-opacity", suitabilityOpacity);
  }, [suitabilityOpacity, ready]);

  // Sites switch to a contrasting colour over the suitability ramp.
  const overlayOn = suitability !== null;
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    const c = MAP_COLORS;
    const fill = overlayOn ? c.siteOnSuitability : c.sitePoint;
    const stroke = overlayOn ? c.siteOnSuitabilityStroke : c.sitePointStroke;
    map.setPaintProperty("sitios-punto", "circle-color", ["case", ["has", "f_proteccion"], c.siteBic, fill]);
    map.setPaintProperty("sitios-punto", "circle-stroke-color", ["case", ["has", "f_proteccion"], c.siteBicStroke, stroke]);
    map.setPaintProperty("sitios-relleno", "fill-color", overlayOn ? c.siteOnSuitability : c.site);
    map.setPaintProperty("sitios-borde", "line-color", [
      "case", ["has", "f_proteccion"], c.siteBic, overlayOn ? c.siteOnSuitabilityStroke : c.siteOutline,
    ]);
  }, [overlayOn, ready]);

  const closePopup = () => {
    pinnedRef.current = false;
    setPopup(null);
  };

  return (
    <div className="map-view">
      <div ref={containerRef} className="map-view__canvas" />
      {popup &&
        createPortal(
          <SitePopup site={popup.props} pinned={popup.pinned} onClose={closePopup} />,
          popupNode.current,
        )}
    </div>
  );
}
