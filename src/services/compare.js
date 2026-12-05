'use strict';

const { NotFoundError, ValidationError } = require('../errors');
const { toSummary } = require('./countries');
const { METRICS } = require('./stats');

function compareMetric(metric, a, b) {
  const valueA = a[metric];
  const valueB = b[metric];
  if (typeof valueA !== 'number' || typeof valueB !== 'number') {
    return { metric, a: valueA, b: valueB, difference: null, ratio: null, winner: null };
  }
  let winner = 'tie';
  if (valueA > valueB) winner = 'a';
  else if (valueB > valueA) winner = 'b';
  return {
    metric,
    a: valueA,
    b: valueB,
    difference: Math.round((valueA - valueB) * 100) / 100,
    ratio: valueB === 0 ? null : Math.round((valueA / valueB) * 100) / 100,
    winner,
  };
}

function intersection(listA, listB) {
  const setB = new Set(listB);
  return listA.filter((item) => setB.has(item));
}

/** Compara dos países por código (cca2 o cca3). */
function compareCountries(service, codeA, codeB) {
  if (!codeA || !codeB) throw new ValidationError('Debes indicar los parámetros a y b');

  const a = service.getByCode(codeA);
  if (!a) throw new NotFoundError(`País no encontrado: ${codeA}`);
  const b = service.getByCode(codeB);
  if (!b) throw new NotFoundError(`País no encontrado: ${codeB}`);
  if (a.cca3 === b.cca3) throw new ValidationError('Los países a comparar deben ser distintos');

  return {
    a: toSummary(a),
    b: toSummary(b),
    metrics: METRICS.map((metric) => compareMetric(metric, a, b)),
    shareBorder: a.borders.includes(b.cca3),
    sameRegion: a.region === b.region,
    commonLanguages: intersection(a.languages, b.languages),
    commonCurrencies: intersection(
      a.currencies.map((c) => c.code),
      b.currencies.map((c) => c.code),
    ),
  };
}

module.exports = { compareCountries, compareMetric };
