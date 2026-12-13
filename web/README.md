# Visor de yacimientos de Castilla y León

Aplicación web estática (React + MapLibre GL + PMTiles) que muestra los yacimientos
arqueológicos, las capas de contexto y los mapas de idoneidad del modelo Random Forest.

## Requisitos

- Node.js ≥ 20.19 y pnpm.
- Para regenerar los datos: Python 3 con GDAL ≥ 3.8 (bindings `osgeo`, driver PMTiles) y numpy.

## Uso

```sh
cd web
pnpm install
pnpm run dev       # desarrollo en http://localhost:5173
pnpm run build     # compila a dist/
pnpm run preview   # sirve dist/ en http://localhost:4173
pnpm run datos     # regenera public/datos/ desde ../capas_finales (ver abajo)
```

Los datos de `public/datos/` ya están en el repositorio, así que para ver o publicar la web
no hace falta regenerarlos. Para hacerlo, primero hay que descomprimir
`../capas_finales/capas_web.gpkg.zip` y `../capas_finales/mapa_idoneidad.gpkg.zip`.

## Despliegue en Vercel

Importar el repositorio y poner **Root Directory = `web`**. Vercel detecta Vite y pnpm
(`pnpm run build`, salida `dist`). Tras desplegar, comprobar que los `.pmtiles` se sirven por rangos:
`curl -sI -H "Range: bytes=0-99" https://<proyecto>.vercel.app/datos/yacimientos.pmtiles` debe dar `206`.

`dist/` es una web estática que puede publicarse en cualquier servidor que admita
peticiones HTTP Range (necesarias para leer los `.pmtiles`).

URL con estado: el visor guarda la vista en el hash, por ejemplo
`#periodo=romano&idoneidad=1&ocultar=1&mapa=ign&ocultas=hidrografia&vista=12/41.65/-4.72`.

## Datos generados (`public/datos/`)

| Fichero | Contenido |
| --- | --- |
| `yacimientos.pmtiles` | Teselas vectoriales de yacimientos: `yacimientos` (polígonos, z9–13) y `yacimientos_pt` (puntos, z5–10). |
| `contexto.pmtiles` | `calzadas`, `vias_pecuarias`, `hidrografia`, `provincias` (todas z4–12). Cada archivo tiene su zoom máximo y MapLibre amplía (overzoom) a partir de él; por eso todas las capas de un archivo llegan a ese zoom. |
| `<periodo>.png`, `<periodo>_sin_conocidos.png` | Idoneidad 0–1 en EPSG:3857 con la rampa leída de `capas_finales/estilos/idoneidad_*.qml`; la segunda sin las celdas que tocan yacimientos conocidos del periodo. |
| `idoneidad.json` | Periodos disponibles, imágenes y esquinas (lon/lat) para MapLibre. |
| `estadisticas.json` | Yacimientos y BIC (`f_proteccion` no nulo) por periodo y por combinación de épocas. |
| `importancia.json` | Importancia de variables del Random Forest por periodo. |

Si falta algún ráster de idoneidad, el script lo omite y el visor oculta ese periodo en los controles de idoneidad.

## Estructura

```
scripts/preparar_datos.py   generación de datos
src/config/                 periodos y épocas, mapas base, colores del mapa (mapStyle.ts), filtros,
                            textos de explicación de la idoneidad (periodNotes.ts)
src/styles/theme.css        tema: colores, tipografías y paneles (variables CSS)
src/components/             MapView, SitePopup, PeriodSlider, LayerLegend (capas + leyenda),
                            SuitabilityControls, VariableImportance, BicChart
src/hooks/                  carga de datos, estado en la URL, animación
```

Para cambiar el aspecto basta con editar `src/styles/theme.css` y `src/config/mapStyle.ts`.

Mapas base: WMTS del IGN (PNOA y IGN Base), © Instituto Geográfico Nacional de España (CC BY 4.0).
