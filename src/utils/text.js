'use strict';

/**
 * Normaliza un texto para búsquedas: minúsculas, sin tildes ni espacios extremos.
 * "  Perú " -> "peru"
 */
function normalize(value) {
  if (value === undefined || value === null) return '';
  return String(value)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

module.exports = { normalize };
