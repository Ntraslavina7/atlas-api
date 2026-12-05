'use strict';

const { compareCountries, compareMetric } = require('../src/services/compare');
const { createCountryService } = require('../src/services/countries');
const { NotFoundError, ValidationError } = require('../src/errors');
const { countries } = require('./fixtures');

const service = createCountryService(countries);

describe('compareCountries', () => {
  test('compara dos países vecinos', () => {
    const result = compareCountries(service, 'cl', 'ARG');
    expect(result.a.name).toBe('Chile');
    expect(result.b.name).toBe('Argentina');
    expect(result.shareBorder).toBe(true);
    expect(result.sameRegion).toBe(true);
    expect(result.commonLanguages).toEqual(['español']);
    expect(result.commonCurrencies).toEqual([]);

    const population = result.metrics.find((m) => m.metric === 'population');
    expect(population.winner).toBe('b');
    expect(population.difference).toBe(18952038 - 44938712);
    expect(population.ratio).toBe(0.42);

    const density = result.metrics.find((m) => m.metric === 'density');
    expect(density.winner).toBe('a');
  });

  test('países lejanos no comparten frontera ni región', () => {
    const result = compareCountries(service, 'JP', 'PE');
    expect(result.shareBorder).toBe(false);
    expect(result.sameRegion).toBe(false);
    expect(result.commonLanguages).toEqual([]);
  });

  test('métricas sin dato quedan en null', () => {
    const result = compareCountries(service, 'AQ', 'CL');
    const population = result.metrics.find((m) => m.metric === 'population');
    expect(population).toEqual({ metric: 'population', a: null, b: 18952038, difference: null, ratio: null, winner: null });
  });

  test('valida parámetros', () => {
    expect(() => compareCountries(service, 'CL')).toThrow(ValidationError);
    expect(() => compareCountries(service, 'CL', 'CHL')).toThrow(/distintos/);
    expect(() => compareCountries(service, 'XX', 'CL')).toThrow(NotFoundError);
    expect(() => compareCountries(service, 'CL', 'XX')).toThrow(NotFoundError);
  });
});

describe('compareMetric', () => {
  test('detecta empate', () => {
    expect(compareMetric('area', { area: 10 }, { area: 10 })).toMatchObject({ winner: 'tie', ratio: 1, difference: 0 });
  });

  test('ratio es null si el divisor es cero', () => {
    expect(compareMetric('area', { area: 10 }, { area: 0 })).toMatchObject({ winner: 'a', ratio: null });
  });
});
