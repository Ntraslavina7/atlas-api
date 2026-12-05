'use strict';

const { normalize } = require('../utils/text');
const { ValidationError } = require('../errors');

const SORT_FIELDS = ['name', 'population', 'area', 'density'];
const MAX_LIMIT = 250;

/** Versión resumida de un país, usada en listados. */
function toSummary(country) {
  return {
    cca2: country.cca2,
    cca3: country.cca3,
    name: country.name,
    flag: country.flag,
    capital: country.capital,
    region: country.region,
    population: country.population,
    area: country.area,
    density: country.density,
  };
}

function compareBy(field) {
  if (field === 'name') return (a, b) => a.name.localeCompare(b.name, 'es');
  // Los valores nulos siempre van al final
  return (a, b) => {
    if (a[field] === null && b[field] === null) return 0;
    if (a[field] === null) return 1;
    if (b[field] === null) return -1;
    return a[field] - b[field];
  };
}

function parseLimit(limit) {
  if (limit === undefined || limit === '') return MAX_LIMIT;
  const value = Number(limit);
  if (!Number.isInteger(value) || value < 1 || value > MAX_LIMIT) {
    throw new ValidationError(`limit debe ser un entero entre 1 y ${MAX_LIMIT}`);
  }
  return value;
}

function matchesQuery(country, query) {
  const fields = [country.name, country.officialName, country.nameEn, country.cca2, country.cca3, ...country.capital];
  return fields.some((field) => normalize(field).includes(query));
}

/**
 * Crea el servicio de países a partir de un arreglo de países.
 * Recibe los datos por parámetro para poder testearlo con datos de prueba.
 */
function createCountryService(countries) {
  const byCca2 = new Map(countries.map((c) => [c.cca2, c]));
  const byCca3 = new Map(countries.map((c) => [c.cca3, c]));

  function getByCode(code) {
    const value = String(code || '').toUpperCase();
    if (value.length === 2) return byCca2.get(value) || null;
    if (value.length === 3) return byCca3.get(value) || null;
    return null;
  }

  function list({ q, region, sort = 'name', order = 'asc', limit } = {}) {
    if (!SORT_FIELDS.includes(sort)) {
      throw new ValidationError(`sort debe ser uno de: ${SORT_FIELDS.join(', ')}`);
    }
    if (order !== 'asc' && order !== 'desc') {
      throw new ValidationError('order debe ser asc o desc');
    }
    const max = parseLimit(limit);

    let result = countries;
    const query = normalize(q);
    if (query) result = result.filter((c) => matchesQuery(c, query));

    const regionQuery = normalize(region);
    if (regionQuery) result = result.filter((c) => normalize(c.region) === regionQuery);

    const sorted = [...result].sort(compareBy(sort));
    if (order === 'desc') {
      // Al invertir, los nulos deben seguir al final
      const withValue = sorted.filter((c) => sort === 'name' || c[sort] !== null).reverse();
      const withoutValue = sorted.filter((c) => sort !== 'name' && c[sort] === null);
      sorted.splice(0, sorted.length, ...withValue, ...withoutValue);
    }

    return {
      total: sorted.length,
      items: sorted.slice(0, max).map(toSummary),
    };
  }

  function neighbors(code) {
    const country = getByCode(code);
    if (!country) return null;
    return country.borders
      .map((cca3) => byCca3.get(cca3))
      .filter(Boolean)
      .map(toSummary);
  }

  function regions() {
    const counts = new Map();
    for (const c of countries) counts.set(c.region, (counts.get(c.region) || 0) + 1);
    return [...counts.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name, 'es'));
  }

  return { all: () => countries, getByCode, list, neighbors, regions };
}

module.exports = { createCountryService, toSummary, SORT_FIELDS, MAX_LIMIT };
