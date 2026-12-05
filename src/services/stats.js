'use strict';

const { normalize } = require('../utils/text');
const { ValidationError } = require('../errors');

const METRICS = ['population', 'area', 'density'];
const DEFAULT_TOP = 10;

function parseTop(top) {
  if (top === undefined || top === '') return DEFAULT_TOP;
  const value = Number(top);
  if (!Number.isInteger(value) || value < 1 || value > 50) {
    throw new ValidationError('top debe ser un entero entre 1 y 50');
  }
  return value;
}

function entry(country, metric) {
  return { cca3: country.cca3, name: country.name, flag: country.flag, value: country[metric] };
}

/**
 * Estadísticas de una métrica (población, superficie o densidad),
 * opcionalmente filtradas por región. Incluye un mapa cca3 -> valor
 * que la web usa para colorear el mapa.
 */
function getStats(countries, { metric = 'population', region, top } = {}) {
  if (!METRICS.includes(metric)) {
    throw new ValidationError(`metric debe ser una de: ${METRICS.join(', ')}`);
  }
  const limit = parseTop(top);
  const regionQuery = normalize(region);

  const withValue = countries
    .filter((c) => !regionQuery || normalize(c.region) === regionQuery)
    .filter((c) => typeof c[metric] === 'number')
    .sort((a, b) => b[metric] - a[metric]);

  if (withValue.length === 0) {
    return { metric, region: region || null, count: 0, min: null, max: null, average: null, top: [], values: {} };
  }

  const sum = withValue.reduce((acc, c) => acc + c[metric], 0);
  const values = Object.fromEntries(withValue.map((c) => [c.cca3, c[metric]]));

  return {
    metric,
    region: region || null,
    count: withValue.length,
    min: entry(withValue[withValue.length - 1], metric),
    max: entry(withValue[0], metric),
    average: Math.round((sum / withValue.length) * 100) / 100,
    top: withValue.slice(0, limit).map((c) => entry(c, metric)),
    values,
  };
}

module.exports = { getStats, METRICS };
