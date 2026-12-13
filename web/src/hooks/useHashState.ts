import { useEffect, useState } from "react";

/**
 * Viewer state mirrored in the URL hash (e.g. #periodo=romano&idoneidad=1),
 * so any view can be shared or reproduced in a screenshot.
 */
export interface HashState {
  periodo: string | null;
  epocas: string[];
  mapa: string | null;
  idoneidad: boolean;
  ocultar: boolean;
  soloBic: boolean;
  opacidad: number | null;
  /** Layers switched off (all layers are on by default). */
  ocultas: string[];
  /** "zoom/lat/lon" of the map view. */
  vista: { zoom: number; center: [number, number] } | null;
}

function parse(hash: string): HashState {
  const p = new URLSearchParams(hash.replace(/^#/, ""));
  const list = (k: string) => (p.has(k) ? p.get(k)!.split(",").filter(Boolean) : null);
  const op = p.get("opacidad");
  const v = (p.get("vista") ?? "").split("/").map(Number);
  const vista = v.length === 3 && v.every((n) => Number.isFinite(n))
    ? { zoom: v[0], center: [v[2], v[1]] as [number, number] } : null;
  return {
    periodo: p.get("periodo"),
    epocas: list("epocas") ?? [],
    mapa: p.get("mapa"),
    idoneidad: p.get("idoneidad") === "1",
    ocultar: p.get("ocultar") === "1",
    soloBic: p.get("bic") === "1",
    opacidad: op !== null && !Number.isNaN(Number(op)) ? Number(op) : null,
    ocultas: list("ocultas") ?? [],
    vista,
  };
}

export function readHashState(): HashState {
  return parse(window.location.hash);
}

export function useHashWriter(state: Record<string, string | null>) {
  const serialized = new URLSearchParams(
    Object.entries(state).filter((e): e is [string, string] => e[1] !== null && e[1] !== ""),
  ).toString();
  const [last, setLast] = useState("");
  useEffect(() => {
    if (serialized === last) return;
    setLast(serialized);
    window.history.replaceState(null, "", serialized ? `#${serialized}` : window.location.pathname);
  }, [serialized, last]);
}
