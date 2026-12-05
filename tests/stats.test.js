'use strict';

const { getStats } = require('../src/services/stats');
const { ValidationError } = require('../src/errors');
const { countries } = require('./fixtures');

describe('getStats', () => {
  test('por defecto calcula población ignorando países sin dato', () => {
    const stats = getStats(countries);
    expect(stats.metric).toBe('population');
    expect(stats.region).toBeNull();
    expect(stats.count).toBe(4);
    expect(stats.max.name).toBe('Japón');
    expect(stats.min.name).toBe('Chile');
    expect(stats.values).not.toHaveProperty('ATA');
    expect(stats.values.CHL).toBe(18952038);
    expect(stats.average).toBe(Math.round(((44938712 + 18952038 + 32510453 + 126264931) / 4) * 100) / 100);
  });

  test('filtra por región y limita el top', () => {
    const stats = getStats(countries, { metric: 'area', region: 'america', top: '2' });
    expect(stats.region).toBe('america');
    expect(stats.count).toBe(3);
    expect(stats.top.map((t) => t.cca3)).toEqual(['ARG', 'PER']);
    expect(stats.top[0]).toEqual({ cca3: 'ARG', name: 'Argentina', flag: '🇦🇷', value: 2780400 });
  });

  test('devuelve estructura vacía cuando no hay datos', () => {
    const stats = getStats(countries, { metric: 'density', region: 'antartida' });
    expect(stats).toEqual({
      metric: 'density', region: 'antartida', count: 0, min: null, max: null, average: null, top: [], values: {},
    });
  });

  test.each([
    [{ metric: 'gdp' }, /metric/],
    [{ top: '0' }, /top/],
    [{ top: '51' }, /top/],
    [{ top: '1.5' }, /top/],
  ])('rechaza parámetros inválidos %o', (params, message) => {
    expect(() => getStats(countries, params)).toThrow(ValidationError);
    expect(() => getStats(countries, params)).toThrow(message);
  });
});
