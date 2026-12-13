import type { BasemapId } from "../types";

const IGN_ATTRIBUTION = "© Instituto Geográfico Nacional de España (CC BY 4.0)";

const wmts = (service: string, layer: string, format: string) =>
  `https://www.ign.es/wmts/${service}?service=WMTS&request=GetTile&version=1.0.0&layer=${layer}` +
  `&style=default&tilematrixset=GoogleMapsCompatible&TileMatrix={z}&TileRow={y}&TileCol={x}&format=${format}`;

export interface Basemap {
  id: BasemapId;
  label: string;
  tiles: string;
  maxzoom: number;
  attribution: string;
}

export const BASEMAPS: Basemap[] = [
  { id: "pnoa", label: "Ortofoto PNOA", tiles: wmts("pnoa-ma", "OI.OrthoimageCoverage", "image/jpeg"), maxzoom: 19, attribution: IGN_ATTRIBUTION },
  { id: "ign", label: "Mapa IGN Base", tiles: wmts("ign-base", "IGNBaseTodo", "image/png"), maxzoom: 18, attribution: IGN_ATTRIBUTION },
];
