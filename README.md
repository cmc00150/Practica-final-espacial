# Yacimientos arqueológicos de Castilla y León

Proyecto final de Sistemas de Información Espacial: yacimientos arqueológicos de Castilla y León
y un modelo Random Forest de idoneidad del terreno para cada periodo histórico.

El repositorio tiene dos carpetas:

| Carpeta | Contenido |
| --- | --- |
| [`capas_finales/`](capas_finales) | Capas definitivas del proyecto y del modelo. |
| [`web/`](web) | Visor web (React + MapLibre GL + PMTiles). Ver su [README](web/README.md). |

## Capas (`capas_finales/`)

| Fichero | Contenido |
| --- | --- |
| `capas_web.gpkg.zip` | Yacimientos, calzadas romanas, vías pecuarias, hidrografía y límites provinciales. |
| `mapa_idoneidad.gpkg.zip` | Ráster de idoneidad (0–1, 250 m) de cada periodo. |
| `estilos/` | Estilos QGIS (`.qml`) de los mapas de idoneidad. |
| `modelo/datasets.gpkg.zip` | Conjuntos de entrenamiento por periodo. |
| `modelo/puntos.gpkg.zip` | Puntos de yacimiento y de fondo con sus variables. |
| `modelo/estilos/` | Estilos QGIS de los ráster del terreno. |
| `modelo/weka/` | Ficheros ARFF, grupos de validación, modelos (`.model.zip`), predicciones e importancia de variables de Weka. |
| `modelo/rasters.gpkg` | Ráster del terreno a 25 m (altitud, pendiente, orientación, TPI, TRI). Ocupa 1,7 GB, así que no está en git: se descarga desde la [Release del repositorio](https://github.com/cmc00150/Practica-final-espacial/releases). |

Todas las capas están en EPSG:25830.

Los ficheros de más de 20 MB están comprimidos en `.zip`, uno por fichero, para no superar el
límite de GitHub. Para usarlos basta con descomprimirlos en la misma carpeta:

```sh
find capas_finales -name "*.zip" -execdir unzip -o {} \;
```

## Web

```sh
cd web
pnpm install
pnpm run dev
```

Para publicarla en Vercel, importar el repositorio con **Root Directory = `web`**.
