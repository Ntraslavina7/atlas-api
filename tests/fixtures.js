'use strict';

/** Datos de prueba pequeños y controlados. */
const countries = [
  {
    cca2: 'AR', cca3: 'ARG', name: 'Argentina', officialName: 'República Argentina', nameEn: 'Argentina',
    flag: '🇦🇷', capital: ['Buenos Aires'], region: 'América', subregion: 'Sudamérica',
    languages: ['español', 'guaraní'], currencies: [{ code: 'ARS', name: 'peso argentino', symbol: '$' }],
    borders: ['BOL', 'BRA', 'CHL', 'PRY', 'URY'], area: 2780400, population: 44938712, populationYear: 2019,
    density: 16.16, latlng: [-34, -64], landlocked: false, independent: true, unMember: true,
  },
  {
    cca2: 'CL', cca3: 'CHL', name: 'Chile', officialName: 'República de Chile', nameEn: 'Chile',
    flag: '🇨🇱', capital: ['Santiago'], region: 'América', subregion: 'Sudamérica',
    languages: ['español'], currencies: [{ code: 'CLP', name: 'peso chileno', symbol: '$' }],
    borders: ['ARG', 'BOL', 'PER'], area: 756102, population: 18952038, populationYear: 2019,
    density: 25.07, latlng: [-30, -71], landlocked: false, independent: true, unMember: true,
  },
  {
    cca2: 'PE', cca3: 'PER', name: 'Perú', officialName: 'República del Perú', nameEn: 'Peru',
    flag: '🇵🇪', capital: ['Lima'], region: 'América', subregion: 'Sudamérica',
    languages: ['español', 'aimara', 'quechua'], currencies: [{ code: 'PEN', name: 'sol peruano', symbol: 'S/ ' }],
    borders: ['BOL', 'BRA', 'CHL', 'COL', 'ECU'], area: 1285216, population: 32510453, populationYear: 2019,
    density: 25.3, latlng: [-10, -76], landlocked: false, independent: true, unMember: true,
  },
  {
    cca2: 'JP', cca3: 'JPN', name: 'Japón', officialName: 'Japón', nameEn: 'Japan',
    flag: '🇯🇵', capital: ['Tokyo'], region: 'Asia', subregion: 'Asia Oriental',
    languages: ['japonés'], currencies: [{ code: 'JPY', name: 'yen', symbol: '¥' }],
    borders: [], area: 377930, population: 126264931, populationYear: 2019,
    density: 334.1, latlng: [36, 138], landlocked: false, independent: true, unMember: true,
  },
  {
    cca2: 'AQ', cca3: 'ATA', name: 'Antártida', officialName: 'Antártida', nameEn: 'Antarctica',
    flag: '🇦🇶', capital: [], region: 'Antártida', subregion: null,
    languages: [], currencies: [],
    borders: [], area: 14000000, population: null, populationYear: null,
    density: null, latlng: [-90, 0], landlocked: false, independent: false, unMember: false,
  },
];

const geo = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { cca3: 'CHL', cca2: 'CL', name: 'Chile', region: 'América' },
      geometry: { type: 'Polygon', coordinates: [[[-70, -18], [-68, -18], [-68, -55], [-75, -55], [-70, -18]]] },
    },
  ],
};

module.exports = { countries, geo };
