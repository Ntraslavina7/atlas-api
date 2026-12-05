'use strict';

const request = require('supertest');
const { createApp } = require('../src/app');
const { countries, geo } = require('./fixtures');

const app = createApp({ countries, geo });

describe('API con datos de prueba', () => {
  test('GET /health', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: 'ok', service: 'atlas-api', countries: 5 });
    expect(res.headers).not.toHaveProperty('x-powered-by');
  });

  test('GET /countries con filtros', async () => {
    const res = await request(app).get('/countries').query({ region: 'america', sort: 'area', order: 'desc' });
    expect(res.status).toBe(200);
    expect(res.body.items.map((c) => c.cca3)).toEqual(['ARG', 'PER', 'CHL']);
  });

  test('GET /countries con parámetro inválido responde 400', async () => {
    const res = await request(app).get('/countries?sort=color');
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/sort/);
  });

  test('GET /countries/:code', async () => {
    const res = await request(app).get('/countries/cl');
    expect(res.status).toBe(200);
    expect(res.body.officialName).toBe('República de Chile');
  });

  test('GET /countries/:code inexistente responde 404', async () => {
    const res = await request(app).get('/countries/XX');
    expect(res.status).toBe(404);
    expect(res.body.error).toMatch(/XX/);
  });

  test('GET /countries/:code/neighbors', async () => {
    const res = await request(app).get('/countries/CHL/neighbors');
    expect(res.status).toBe(200);
    expect(res.body.map((c) => c.cca3)).toEqual(['ARG', 'PER']);
  });

  test('GET /countries/:code/neighbors inexistente responde 404', async () => {
    const res = await request(app).get('/countries/XX/neighbors');
    expect(res.status).toBe(404);
  });

  test('GET /regions', async () => {
    const res = await request(app).get('/regions');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(3);
  });

  test('GET /stats', async () => {
    const res = await request(app).get('/stats?metric=density');
    expect(res.status).toBe(200);
    expect(res.body.max.cca3).toBe('JPN');
  });

  test('GET /compare', async () => {
    const res = await request(app).get('/compare?a=CL&b=PE');
    expect(res.status).toBe(200);
    expect(res.body.shareBorder).toBe(true);
  });

  test('GET /compare con país inexistente responde 404', async () => {
    const res = await request(app).get('/compare?a=CL&b=XX');
    expect(res.status).toBe(404);
  });

  test('GET /geo con caché', async () => {
    const res = await request(app).get('/geo');
    expect(res.status).toBe(200);
    expect(res.headers['cache-control']).toMatch(/max-age/);
    expect(res.body.features).toHaveLength(1);
  });

  test('ruta inexistente responde 404 en JSON', async () => {
    const res = await request(app).get('/nada');
    expect(res.status).toBe(404);
    expect(res.body.error).toMatch(/Ruta no encontrada/);
  });

  test('errores inesperados responden 500 sin filtrar detalles', async () => {
    // Forzamos un error interno con un país cuya región no se puede convertir a texto
    const corrupt = { ...countries[0], region: { toString: () => { throw new Error('boom'); } } };
    const brokenApp = createApp({ countries: [corrupt], geo });
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});

    const res = await request(brokenApp).get('/stats?region=america');

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: 'Error interno del servidor' });
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });
});

describe('API con datos reales', () => {
  const realApp = createApp();

  test('carga los 250 países y encuentra Chile', async () => {
    const health = await request(realApp).get('/health');
    expect(health.body.countries).toBe(250);

    const res = await request(realApp).get('/countries/CL');
    expect(res.body).toMatchObject({ name: 'Chile', capital: ['Santiago'], region: 'América' });
  });

  test('el GeoJSON trae fronteras con código cca3', async () => {
    const res = await request(realApp).get('/geo');
    expect(res.body.type).toBe('FeatureCollection');
    expect(res.body.features.length).toBeGreaterThan(150);
    expect(res.body.features[0].properties).toHaveProperty('cca3');
  });
});
