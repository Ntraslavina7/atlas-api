'use strict';

const { normalize } = require('../src/utils/text');

describe('normalize', () => {
  test('quita tildes, pasa a minúsculas y recorta espacios', () => {
    expect(normalize('  Perú ')).toBe('peru');
    expect(normalize('ÁFRICA')).toBe('africa');
    expect(normalize('Japón')).toBe('japon');
  });

  test('devuelve cadena vacía para null o undefined', () => {
    expect(normalize(null)).toBe('');
    expect(normalize(undefined)).toBe('');
  });

  test('convierte números a texto', () => {
    expect(normalize(42)).toBe('42');
  });
});
