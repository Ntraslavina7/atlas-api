# atlas-api

API REST en Node.js (Express) con datos de los 250 países del mundo: fichas, estadísticas, comparaciones y fronteras en GeoJSON. La consume **atlas-web**.

## Requisitos

- Node.js 20 o superior
- pnpm 11 (`npm install -g pnpm`)

## Uso

```bash
pnpm install
pnpm start          # http://localhost:4000
pnpm dev        # con recarga automática
pnpm test           # tests + cobertura (coverage/lcov.info)
pnpm lint
```

Variables de entorno:

| Variable | Por defecto | Descripción |
|---|---|---|
| `PORT` | `4000` | Puerto HTTP |

## Endpoints

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/health` | Estado del servicio |
| GET | `/countries?q=&region=&sort=&order=&limit=` | Lista filtrada. `sort`: `name`, `population`, `area`, `density`. `order`: `asc`/`desc` |
| GET | `/countries/:code` | Ficha completa (código ISO de 2 o 3 letras: `CL`, `CHL`) |
| GET | `/countries/:code/neighbors` | Países fronterizos |
| GET | `/regions` | Regiones y cantidad de países |
| GET | `/stats?metric=&region=&top=` | Mínimo, máximo, promedio, top N y valores por país. `metric`: `population`, `area`, `density` |
| GET | `/compare?a=CL&b=AR` | Comparación entre dos países |
| GET | `/geo` | Fronteras (GeoJSON) |

Ejemplos:

```bash
curl "http://localhost:4000/countries?q=peru"
curl "http://localhost:4000/countries?region=america&sort=population&order=desc&limit=5"
curl "http://localhost:4000/compare?a=CL&b=AR"
```

Los errores responden JSON `{ "error": "..." }` con código 400 (parámetro inválido), 404 (no encontrado) o 500.

## Estructura

```
src/
├── app.js            # rutas Express y manejo de errores
├── server.js         # arranque del servidor
├── errors.js         # errores HTTP
├── data/             # countries.json y countries.geo.json (generados)
├── services/         # lógica: countries, stats, compare
└── utils/text.js     # normalización de texto (búsqueda sin tildes)
scripts/build-data.js # regenera src/data desde los datasets originales
tests/                # Jest + supertest
```

## Datos

Los archivos de `src/data` se generan con `scripts/build-data.js` a partir de:

- [mledoze/countries](https://github.com/mledoze/countries): fichas de países (licencia ODbL).
- [Natural Earth](https://www.naturalearthdata.com/): fronteras 1:110m y población estimada (dominio público).
