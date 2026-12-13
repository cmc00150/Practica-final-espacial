import { useEffect, useState } from "react";
import type { ImportanceFile, StatsFile, SuitabilityManifest, ViewerData } from "../types";

const base = import.meta.env.BASE_URL;

async function fetchJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${base}${path}`);
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

/** Loads the generated JSON files; any missing file resolves to null. */
export function useViewerData(): ViewerData & { loading: boolean } {
  const [data, setData] = useState<ViewerData>({ suitability: null, stats: null, importance: null });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    Promise.all([
      fetchJson<SuitabilityManifest>("datos/idoneidad.json"),
      fetchJson<StatsFile>("datos/estadisticas.json"),
      fetchJson<ImportanceFile>("datos/importancia.json"),
    ]).then(([suitability, stats, importance]) => {
      if (!alive) return;
      setData({ suitability, stats, importance });
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  return { ...data, loading };
}
