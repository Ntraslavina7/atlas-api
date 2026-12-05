#!/usr/bin/env node
/**
 * Genera los datos que usa la API a partir de datasets abiertos:
 *   - mledoze/countries (ODbL)            -> fichas de países
 *   - Natural Earth 1:110m (dominio público) -> fronteras (GeoJSON)
 *   - Natural Earth 1:50m  (dominio público) -> población estimada
 *
 * Uso:
 *   node scripts/build-data.js <countries.json> <ne_110m.geojson> <ne_50m.geojson>
 *
 * Salida: src/data/countries.json y src/data/countries.geo.json
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const REGIONS = {
  Americas: 'América',
  Europe: 'Europa',
  Asia: 'Asia',
  Africa: 'África',
  Oceania: 'Oceanía',
  Antarctic: 'Antártida',
};

const SUBREGIONS = {
  'South America': 'Sudamérica',
  'Central America': 'Centroamérica',
  'North America': 'Norteamérica',
  Caribbean: 'Caribe',
  'Northern Europe': 'Europa del Norte',
  'Western Europe': 'Europa Occidental',
  'Southern Europe': 'Europa del Sur',
  'Eastern Europe': 'Europa del Este',
  'Central Europe': 'Europa Central',
  'Southeast Europe': 'Europa del Sudeste',
  'Western Asia': 'Asia Occidental',
  'Central Asia': 'Asia Central',
  'Southern Asia': 'Asia del Sur',
  'South-Eastern Asia': 'Sudeste Asiático',
  'Eastern Asia': 'Asia Oriental',
  'Northern Africa': 'África del Norte',
  'Western Africa': 'África Occidental',
  'Middle Africa': 'África Central',
  'Eastern Africa': 'África Oriental',
  'Southern Africa': 'África Austral',
  'Australia and New Zealand': 'Australia y Nueva Zelanda',
  Melanesia: 'Melanesia',
  Micronesia: 'Micronesia',
  Polynesia: 'Polinesia',
};

// Códigos de Natural Earth que no coinciden con ISO en mledoze/countries
const NE_CODE_FIXES = { KOS: 'UNK' };

const languageNames = new Intl.DisplayNames('es', { type: 'language' });
const currencyNames = new Intl.DisplayNames('es', { type: 'currency' });

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function neCode(props) {
  const code = props.ISO_A3_EH !== '-99' ? props.ISO_A3_EH : props.ADM0_A3;
  return NE_CODE_FIXES[code] || code;
}

function translateLanguage(code, fallback) {
  try {
    const name = languageNames.of(code);
    return name && name !== code ? name : fallback;
  } catch {
    return fallback;
  }
}

function translateCurrency(code, fallback) {
  try {
    const name = currencyNames.of(code);
    return name && name !== code ? name : fallback;
  } catch {
    return fallback;
  }
}

function roundCoords(coords) {
  if (typeof coords[0] === 'number') {
    return [Math.round(coords[0] * 100) / 100, Math.round(coords[1] * 100) / 100];
  }
  return coords.map(roundCoords);
}

function main() {
  const [countriesFile, ne110File, ne50File] = process.argv.slice(2);
  if (!countriesFile || !ne110File || !ne50File) {
    console.error('Uso: node scripts/build-data.js <countries.json> <ne_110m.geojson> <ne_50m.geojson>');
    process.exit(1);
  }

  const raw = readJson(countriesFile);
  const ne110 = readJson(ne110File);
  const ne50 = readJson(ne50File);

  const population = new Map();
  for (const f of ne50.features) {
    const p = f.properties;
    if (p.POP_EST > 0) population.set(neCode(p), { value: p.POP_EST, year: p.POP_YEAR });
  }

  const unmappedSubregions = new Set();

  const countries = raw
    .map((c) => {
      const pop = population.get(c.cca3);
      const area = c.area > 0 ? c.area : null;
      const populationValue = pop ? pop.value : null;
      if (c.subregion && !SUBREGIONS[c.subregion]) unmappedSubregions.add(c.subregion);
      return {
        cca2: c.cca2,
        cca3: c.cca3,
        name: c.translations?.spa?.common || c.name.common,
        officialName: c.translations?.spa?.official || c.name.official,
        nameEn: c.name.common,
        flag: c.flag,
        capital: c.capital || [],
        region: REGIONS[c.region] || c.region,
        subregion: SUBREGIONS[c.subregion] || c.subregion || null,
        languages: Object.entries(c.languages || {}).map(([code, name]) => translateLanguage(code, name)),
        currencies: Object.entries(c.currencies || {}).map(([code, cur]) => ({
          code,
          name: translateCurrency(code, cur.name),
          symbol: cur.symbol || null,
        })),
        borders: c.borders || [],
        area,
        population: populationValue,
        populationYear: pop ? pop.year : null,
        density: populationValue && area ? Math.round((populationValue / area) * 100) / 100 : null,
        latlng: c.latlng,
        landlocked: Boolean(c.landlocked),
        independent: Boolean(c.independent),
        unMember: Boolean(c.unMember),
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'es'));

  const known = new Map(countries.map((c) => [c.cca3, c]));
  const features = ne110.features
    .map((f) => ({ code: neCode(f.properties), geometry: f.geometry }))
    .filter(({ code }) => known.has(code))
    .map(({ code, geometry }) => {
      const c = known.get(code);
      return {
        type: 'Feature',
        properties: { cca3: c.cca3, cca2: c.cca2, name: c.name, region: c.region },
        geometry: { type: geometry.type, coordinates: roundCoords(geometry.coordinates) },
      };
    });

  const outDir = path.join(__dirname, '..', 'src', 'data');
  fs.writeFileSync(path.join(outDir, 'countries.json'), JSON.stringify(countries, null, 1));
  fs.writeFileSync(
    path.join(outDir, 'countries.geo.json'),
    JSON.stringify({ type: 'FeatureCollection', features }),
  );

  console.log(`Países: ${countries.length} (con población: ${countries.filter((c) => c.population).length})`);
  console.log(`Fronteras (features): ${features.length}`);
  if (unmappedSubregions.size) console.log('Subregiones sin traducir:', [...unmappedSubregions].join(', '));
}

main();
