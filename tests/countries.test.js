'use strict';

const { createCountryService, MAX_LIMIT } = require('../src/services/countries');
const { ValidationError } = require('../src/errors');
const { countries } = require('./fixtures');

const service = createCountryService(countries);
const names = (result) => result.items.map((c) => c.name);

describe('getByCode', () => {
  test('encuentra por cca2 y cca3 sin importar mayúsculas', () => {
    expect(service.getByCode('cl').name).toBe('Chile');
    expect(service.getByCode('CHL').name).toBe('Chile');
    expect(service.getByCode('per').name).toBe('Perú');
  });

  test('devuelve null para códigos inexistentes o inválidos', () => {
    expect(service.getByCode('XX')).toBeNull();
    expect(service.getByCode('XXX')).toBeNull();
    expect(service.getByCode('CHILE')).toBeNull();
    expect(service.getByCode(undefined)).toBeNull();
  });
});

describe('list', () => {
  test('sin filtros devuelve todos ordenados por nombre', () => {
    const result = service.list();
    expect(result.total).toBe(5);
    expect(names(result)).toEqual(['Antártida', 'Argentina', 'Chile', 'Japón', 'Perú']);
  });

  test('busca sin importar tildes por nombre, nombre en inglés, capital y código', () => {
    expect(names(service.list({ q: 'peru' }))).toEqual(['Perú']);
    expect(names(service.list({ q: 'japan' }))).toEqual(['Japón']);
    expect(names(service.list({ q: 'santiago' }))).toEqual(['Chile']);
    expect(names(service.list({ q: 'ARG' }))).toEqual(['Argentina']);
    expect(service.list({ q: 'zzz' }).total).toBe(0);
  });

  test('filtra por región sin importar tildes ni mayúsculas', () => {
    expect(names(service.list({ region: 'america' }))).toEqual(['Argentina', 'Chile', 'Perú']);
    expect(names(service.list({ region: 'ASIA' }))).toEqual(['Japón']);
  });

  test('ordena por métrica ascendente dejando nulos al final', () => {
    expect(names(service.list({ sort: 'population' }))).toEqual(['Chile', 'Perú', 'Argentina', 'Japón', 'Antártida']);
  });

  test('ordena por métrica descendente dejando nulos al final', () => {
    expect(names(service.list({ sort: 'population', order: 'desc' }))).toEqual([
      'Japón', 'Argentina', 'Perú', 'Chile', 'Antártida',
    ]);
  });

  test('ordena por nombre descendente', () => {
    expect(names(service.list({ order: 'desc' }))).toEqual(['Perú', 'Japón', 'Chile', 'Argentina', 'Antártida']);
  });

  test('aplica el límite pero informa el total', () => {
    const result = service.list({ limit: '2' });
    expect(result.total).toBe(5);
    expect(result.items).toHaveLength(2);
  });

  test('los ítems son resúmenes, sin todos los campos', () => {
    const [item] = service.list({ q: 'chile' }).items;
    expect(item).toEqual({
      cca2: 'CL', cca3: 'CHL', name: 'Chile', flag: '🇨🇱', capital: ['Santiago'],
      region: 'América', population: 18952038, area: 756102, density: 25.07,
    });
  });

  test.each([
    [{ sort: 'color' }, /sort/],
    [{ order: 'up' }, /order/],
    [{ limit: '0' }, /limit/],
    [{ limit: String(MAX_LIMIT + 1) }, /limit/],
    [{ limit: 'abc' }, /limit/],
  ])('rechaza parámetros inválidos %o', (params, message) => {
    expect(() => service.list(params)).toThrow(ValidationError);
    expect(() => service.list(params)).toThrow(message);
  });
});

describe('neighbors', () => {
  test('devuelve sólo los vecinos que existen en los datos', () => {
    expect(service.neighbors('CL').map((c) => c.cca3)).toEqual(['ARG', 'PER']);
  });

  test('devuelve arreglo vacío para islas', () => {
    expect(service.neighbors('JP')).toEqual([]);
  });

  test('devuelve null si el país no existe', () => {
    expect(service.neighbors('XX')).toBeNull();
  });
});

describe('regions', () => {
  test('cuenta los países por región, ordenadas por nombre', () => {
    expect(service.regions()).toEqual([
      { name: 'América', count: 3 },
      { name: 'Antártida', count: 1 },
      { name: 'Asia', count: 1 },
    ]);
  });
});

test('all devuelve los datos originales', () => {
  expect(service.all()).toBe(countries);
});
