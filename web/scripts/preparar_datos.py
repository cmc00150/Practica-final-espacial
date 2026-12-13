#!/usr/bin/env python3
"""Build every data file the web viewer needs into web/datos/.

Rerunnable and idempotent: outputs are rebuilt from scratch on each run.
Sources (read-only):
  capas_finales/capas_web.gpkg      vector layers
  capas_finales/mapa_idoneidad.gpkg suitability rasters idoneidad_<period>
Requires GDAL >= 3.8 Python bindings (PMTiles driver) and numpy.
"""

import itertools
import json
import os
import shutil
import sys

import numpy as np
from osgeo import gdal, ogr, osr

gdal.UseExceptions()

WEB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = os.path.dirname(WEB)
VECTOR_SRC = os.path.join(ROOT, "capas_finales", "capas_web.gpkg")
RASTER_SRC = os.path.join(ROOT, "capas_finales", "mapa_idoneidad.gpkg")
OUT = os.path.join(WEB, "public", "datos")
TMP = os.path.join(OUT, ".tmp")

# Period id (raster name) -> (site field, label). Field typos are kept as in the source.
PERIODS = [
    ("paleolitico", "p_paleolitico", "Paleolítico"),
    ("neolitico_calcolitico", "p_neolitico_calcolitico", "Neolítico-Calcolítico"),
    ("bronce", "p_bronce", "Edad del Bronce"),
    ("hierro", "p_hierro", "Edad del Hierro"),
    ("romano", "p_romano", "Romano"),
    ("altomedieval", "p_altomediaval", "Altomedieval"),
    ("medieval_cristiano", "p_mediaval_cristiano", "Medieval cristiano"),
    ("moderno", "p_moderno", "Moderno"),
]

EPOCHS = [
    "paleolitico_inferior", "paleolitico_medio", "paleolitico_superior", "epipaleolitico",
    "neolitico", "calcolitico", "campaniforme", "bronce_antiguo", "bronce_medio",
    "bronce_final", "hierro_i", "hierro_ii", "romano_republicano", "romano_altoimperial",
    "tardorromano", "visigodo", "islamico", "altomedieval", "plenomedieval_cristiano",
    "bajomedieval_cristiano", "moderno", "contemporaneo", "contemporaneo_guerra_civil",
    "indeterminado", "pendiente_adscripcion",
]

# Colour ramp read from the QGIS styles (capas_finales/estilos/idoneidad_*.qml),
# so changing the style in QGIS and re-running this script updates the web.
STYLES_DIR = os.path.join(ROOT, "capas_finales", "estilos")
FALLBACK_RAMP = [
    (0.00, (255, 255, 178)),
    (0.25, (254, 204, 92)),
    (0.50, (253, 141, 60)),
    (0.75, (240, 59, 32)),
    (1.00, (189, 0, 38)),
]


def read_qml_ramp(path):
    """Return [(value 0-1, (r, g, b)), ...] from a QGIS raster colorrampshader."""
    import xml.etree.ElementTree as ET
    shader = ET.parse(path).getroot().find(".//colorrampshader")
    if shader is None:
        return None
    lo = float(shader.get("minimumValue", 0))
    hi = float(shader.get("maximumValue", 1))
    stops = []
    for item in shader.findall("item"):
        c = item.get("color", "").lstrip("#")
        if len(c) < 6:
            continue
        v = (float(item.get("value")) - lo) / ((hi - lo) or 1)
        stops.append((v, tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))))
    return sorted(stops) or None


def load_ramp():
    if os.path.isdir(STYLES_DIR):
        for name in sorted(os.listdir(STYLES_DIR)):
            if name.startswith("idoneidad_") and name.endswith(".qml"):
                ramp = read_qml_ramp(os.path.join(STYLES_DIR, name))
                if ramp:
                    print(f"Ramp from {name}: {len(ramp)} stops")
                    return ramp
    print("No idoneidad_*.qml found: using the fallback ramp")
    return FALLBACK_RAMP


RAMP = load_ramp()

# Epochs of each period (report table "periodos"); must match src/config/periods.ts.
PERIOD_EPOCHS = {
    "paleolitico": ["paleolitico_inferior", "paleolitico_medio", "paleolitico_superior", "epipaleolitico"],
    "neolitico_calcolitico": ["neolitico", "calcolitico", "campaniforme"],
    "bronce": ["bronce_antiguo", "bronce_medio", "bronce_final"],
    "hierro": ["hierro_i", "hierro_ii"],
    "romano": ["romano_republicano", "romano_altoimperial", "tardorromano"],
    "altomedieval": ["visigodo", "islamico", "altomedieval"],
    "medieval_cristiano": ["plenomedieval_cristiano", "bajomedieval_cristiano"],
    "moderno": ["moderno", "contemporaneo", "contemporaneo_guerra_civil"],
}

IMPORTANCE_VARS = ["Agua", "Calzada", "Vía pec.", "Altitud", "Pend.", "N-S", "E-O", "TPI", "TRI"]
IMPORTANCE = {
    "paleolitico": [0.26, 0.25, 0.23, 0.22, 0.22, 0.24, 0.22, 0.20, 0.19],
    "neolitico_calcolitico": [0.16, 0.16, 0.14, 0.21, 0.22, 0.23, 0.20, 0.19, 0.18],
    "bronce": [0.21, 0.20, 0.18, 0.21, 0.22, 0.22, 0.20, 0.19, 0.18],
    "hierro": [0.20, 0.20, 0.18, 0.22, 0.23, 0.23, 0.22, 0.20, 0.19],
    "romano": [0.21, 0.20, 0.17, 0.20, 0.21, 0.20, 0.19, 0.18, 0.17],
    "altomedieval": [0.20, 0.19, 0.17, 0.20, 0.21, 0.20, 0.19, 0.19, 0.18],
    "medieval_cristiano": [0.19, 0.18, 0.16, 0.19, 0.20, 0.21, 0.20, 0.18, 0.17],
    "moderno": [0.19, 0.19, 0.17, 0.20, 0.20, 0.21, 0.20, 0.18, 0.17],
}

NODATA = -9999.0

# Vector tiles go into two archives. MapLibre only overzooms a source beyond the
# archive's max zoom, so every layer of an archive must reach that max zoom:
# otherwise the deepest tiles exist without it and the layer disappears.
# Site polygons are tiny (well under one pixel below z10), so a point-on-surface
# layer covers low zooms.
TILESETS = {
    "yacimientos": {
        "minzoom": 5, "maxzoom": 13,
        "layers": {
            "yacimientos": {"target_name": "yacimientos", "minzoom": 9, "maxzoom": 13},
            # Only drawn below z10 (style maxzoom), so it may stop at z10.
            "yacimientos_pt": {"target_name": "yacimientos_pt", "minzoom": 5, "maxzoom": 10},
        },
    },
    "contexto": {
        "minzoom": 4, "maxzoom": 12,
        "layers": {
            "calzadas": {"target_name": "calzadas", "minzoom": 4, "maxzoom": 12},
            "vias_pecuarias": {"target_name": "vias_pecuarias", "minzoom": 4, "maxzoom": 12},
            "hidrografia": {"target_name": "hidrografia", "minzoom": 4, "maxzoom": 12},
            "provincias": {"target_name": "provincias", "minzoom": 4, "maxzoom": 12},
        },
    },
}


def log(msg):
    print(msg, flush=True)


def site_fields():
    return ["id", "d_bien_denom", "d_categ_prot", "l_url_pweb", "f_proteccion"] + EPOCHS + [p[1] for p in PERIODS]


def build_staging_gpkg():
    """Copy the needed layers/fields to a temporary 2D EPSG:3857 GeoPackage."""
    staging = os.path.join(TMP, "staging.gpkg")
    web = osr.SpatialReference()
    web.ImportFromEPSG(3857)

    # Only the attributes the viewer uses are kept, to keep tiles small.
    simple = [
        ("calzadas_romanas", "calzadas", "Name"),
        ("vias_pecuarias", "vias_pecuarias", "n_vp,n_categori"),
        ("hidrografia", "hidrografia", "nom_rio,categoria"),
        ("delimitaciones_provincias", "provincias", "NAME_BOUND"),
    ]
    first = True
    for src_name, dst_name, select in [("yacimientos", "yacimientos", ",".join(site_fields()))] + simple:
        opts = gdal.VectorTranslateOptions(
            format="GPKG",
            layerName=dst_name,
            dstSRS="EPSG:3857",
            dim="XY",
            selectFields=select.split(","),
            geometryType="PROMOTE_TO_MULTI",
            accessMode=None if first else "update",
            layers=[src_name],
        )
        gdal.VectorTranslate(staging, VECTOR_SRC, options=opts)
        first = False

    # Low-zoom point representation of the sites (point on surface keeps it inside).
    ds = ogr.Open(staging, 1)
    src = ds.GetLayerByName("yacimientos")
    dst = ds.CreateLayer("yacimientos_pt", web, ogr.wkbPoint)
    defn = src.GetLayerDefn()
    for i in range(defn.GetFieldCount()):
        dst.CreateField(defn.GetFieldDefn(i))
    dst.StartTransaction()
    for feat in src:
        out = ogr.Feature(dst.GetLayerDefn())
        out.SetFrom(feat)
        geom = feat.GetGeometryRef()
        if geom is not None:
            out.SetGeometry(geom.PointOnSurface())
        dst.CreateFeature(out)
    dst.CommitTransaction()
    ds = None
    return staging


def build_pmtiles(staging, name, spec):
    target = os.path.join(OUT, f"{name}.pmtiles")
    conf = os.path.join(TMP, f"conf_{name}.json")
    with open(conf, "w") as fh:
        json.dump(spec["layers"], fh)
    opts = gdal.VectorTranslateOptions(
        format="PMTiles",
        datasetCreationOptions=[
            f"NAME={name}",
            f"MINZOOM={spec['minzoom']}",
            f"MAXZOOM={spec['maxzoom']}",
            f"CONF={conf}",
            "MAX_SIZE=2000000",
            "MAX_FEATURES=200000",
            "SIMPLIFICATION=4",
            "SIMPLIFICATION_MAX_ZOOM=1",
        ],
        layers=list(spec["layers"].keys()),
    )
    gdal.VectorTranslate(target, staging, options=opts)
    log(f"  {name}.pmtiles: {os.path.getsize(target) / 1e6:.1f} MB")


# Paletted PNG: index 0 is transparent nodata, 1..LEVELS sample the ramp.
# 64 steps are visually continuous and keep each PNG well under 1 MB.
LEVELS = 64


def ramp_color(v):
    stops = np.array([s for s, _ in RAMP])
    cols = np.array([c for _, c in RAMP], dtype=float)
    return tuple(int(round(np.interp(v, stops, cols[:, ch]))) for ch in range(3))


def write_png(path, values):
    """Write a float array (NaN = nodata) as an 8-bit paletted PNG with the ramp."""
    idx = np.where(np.isnan(values), 0, 1 + np.round(np.clip(np.nan_to_num(values), 0, 1) * (LEVELS - 1)))
    idx = idx.astype(np.uint8)
    h, w = idx.shape
    mem = gdal.GetDriverByName("MEM").Create("", w, h, 1, gdal.GDT_Byte)
    band = mem.GetRasterBand(1)
    band.WriteArray(idx)
    ct = gdal.ColorTable()
    ct.SetColorEntry(0, (0, 0, 0, 0))
    for i in range(LEVELS):
        ct.SetColorEntry(i + 1, ramp_color(i / (LEVELS - 1)) + (255,))
    band.SetRasterColorTable(ct)
    gdal.GetDriverByName("PNG").CreateCopy(path, mem, options=["ZLEVEL=9"])
    aux = path + ".aux.xml"
    if os.path.exists(aux):
        os.remove(aux)


def warp_to_web(src_ds):
    """Reproject a float raster to EPSG:3857; returns (array with NaN, geotransform)."""
    warped = gdal.Warp(
        "", src_ds, format="MEM", dstSRS="EPSG:3857", resampleAlg="bilinear",
        srcNodata=NODATA, dstNodata=NODATA, outputType=gdal.GDT_Float32,
    )
    arr = warped.GetRasterBand(1).ReadAsArray().astype(np.float32)
    arr[arr == NODATA] = np.nan
    return arr, warped.GetGeoTransform()


def corners_lonlat(gt, w, h):
    """MapLibre image source order: top-left, top-right, bottom-right, bottom-left."""
    web = osr.SpatialReference()
    web.ImportFromEPSG(3857)
    ll = osr.SpatialReference()
    ll.ImportFromEPSG(4326)
    ll.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
    tr = osr.CoordinateTransformation(web, ll)
    pts = [(0, 0), (w, 0), (w, h), (0, h)]
    out = []
    for px, py in pts:
        x = gt[0] + px * gt[1]
        y = gt[3] + py * gt[5]
        lon, lat, _ = tr.TransformPoint(x, y)
        out.append([round(lon, 6), round(lat, 6)])
    return out


def build_suitability():
    manifest = {"rango": [0, 1], "rampa": [[s, "#%02x%02x%02x" % c] for s, c in RAMP], "periodos": {}}
    sites = ogr.Open(VECTOR_SRC)
    for period, field, label in PERIODS:
        name = f"idoneidad_{period}"
        try:
            src = gdal.Open(f"GPKG:{RASTER_SRC}:{name}")
            if src is None:
                raise RuntimeError("not opened")
            # Force a read: an incomplete table fails here.
            src.GetRasterBand(1).ReadAsArray(0, 0, 1, 1)
        except Exception as exc:  # missing or still being regenerated
            log(f"  {name}: skipped ({exc})")
            continue

        base = gdal.Translate("", src, format="MEM", outputType=gdal.GDT_Float32)
        band = base.GetRasterBand(1)
        band.SetNoDataValue(NODATA)
        arr, gt = warp_to_web(base)
        h, w = arr.shape
        write_png(os.path.join(OUT, f"{period}.png"), arr)

        # Variant with cells overlapping known sites of the period set to nodata.
        mask = gdal.GetDriverByName("MEM").Create("", base.RasterXSize, base.RasterYSize, 1, gdal.GDT_Byte)
        mask.SetGeoTransform(base.GetGeoTransform())
        mask.SetProjection(base.GetProjection())
        layer = sites.GetLayerByName("yacimientos")
        layer.SetAttributeFilter(f"{field} = 1")
        gdal.RasterizeLayer(mask, [1], layer, burn_values=[1], options=["ALL_TOUCHED=TRUE"])
        layer.SetAttributeFilter(None)
        m = mask.GetRasterBand(1).ReadAsArray().astype(bool)
        vals = band.ReadAsArray()
        vals[m] = NODATA
        band.WriteArray(vals)
        arr2, gt2 = warp_to_web(base)
        assert arr2.shape == (h, w) and gt2 == gt
        write_png(os.path.join(OUT, f"{period}_sin_conocidos.png"), arr2)

        manifest["periodos"][period] = {
            "etiqueta": label,
            "imagen": f"datos/{period}.png",
            "imagen_sin_conocidos": f"datos/{period}_sin_conocidos.png",
            "esquinas": corners_lonlat(gt, w, h),
            "celdas_ocultadas": int(m.sum()),
        }
        log(f"  {name}: {w}x{h} px, {int(m.sum())} cells with known sites")

    with open(os.path.join(OUT, "idoneidad.json"), "w", encoding="utf-8") as fh:
        json.dump(manifest, fh, ensure_ascii=False, indent=1)


def count_sites(ds, where):
    lyr = ds.ExecuteSQL(
        f"SELECT COUNT(*) AS n, COUNT(f_proteccion) AS bic FROM yacimientos {where}")
    feat = lyr.GetNextFeature()
    n, bic = feat.GetField("n"), feat.GetField("bic")
    ds.ReleaseResultSet(lyr)
    return {"total": n, "bic": bic, "porcentaje": round(100.0 * bic / n, 2) if n else 0.0}


def build_stats():
    """Sites and BIC counts per period and per epoch selection.

    "epocas" holds every non-empty combination of the epochs of a period, keyed
    by the sorted epoch ids joined with ",", because the viewer filters with OR
    and a union cannot be derived from per-epoch counts.
    """
    ds = ogr.Open(VECTOR_SRC)
    stats = {"periodos": [], "epocas": {}}
    for period, field, label in [("todos", None, "Todos")] + PERIODS:
        where = f"WHERE {field} = 1" if field else ""
        stats["periodos"].append({"id": period, "etiqueta": label, **count_sites(ds, where)})
    for epochs in PERIOD_EPOCHS.values():
        for k in range(1, len(epochs) + 1):
            for combo in itertools.combinations(sorted(epochs), k):
                where = "WHERE " + " OR ".join(f"{e} = 1" for e in combo)
                stats["epocas"][",".join(combo)] = count_sites(ds, where)
    with open(os.path.join(OUT, "estadisticas.json"), "w", encoding="utf-8") as fh:
        json.dump(stats, fh, ensure_ascii=False, indent=1)


def build_importance():
    data = {
        "variables": IMPORTANCE_VARS,
        "metrica": "Disminución media de impureza (Random Forest, Weka)",
        "periodos": [{"id": p, "etiqueta": lab, "valores": IMPORTANCE[p]} for p, _, lab in PERIODS],
    }
    with open(os.path.join(OUT, "importancia.json"), "w", encoding="utf-8") as fh:
        json.dump(data, fh, ensure_ascii=False, indent=1)


def main():
    if gdal.GetDriverByName("PMTiles") is None:
        sys.exit("GDAL lacks the PMTiles driver (needs GDAL >= 3.8)")
    if "--solo-estadisticas" in sys.argv:
        # Quick path: only the JSON files, keeping tiles and images.
        os.makedirs(OUT, exist_ok=True)
        build_stats()
        build_importance()
        log("Statistics and importance rebuilt.")
        return
    # Empty the folder but keep it: deleting the folder itself makes a running
    # `vite dev` lose track of public/datos and serve index.html instead.
    os.makedirs(OUT, exist_ok=True)
    for name in os.listdir(OUT):
        path = os.path.join(OUT, name)
        shutil.rmtree(path) if os.path.isdir(path) else os.remove(path)
    os.makedirs(TMP)
    log("Statistics and importance...")
    build_stats()
    build_importance()
    log("Vector tiles...")
    staging = build_staging_gpkg()
    for name, spec in TILESETS.items():
        build_pmtiles(staging, name, spec)
    log("Suitability overlays...")
    build_suitability()
    shutil.rmtree(TMP)
    log("Done:")
    for name in sorted(os.listdir(OUT)):
        log(f"  {name:40s} {os.path.getsize(os.path.join(OUT, name)) / 1e6:8.2f} MB")


if __name__ == "__main__":
    main()
