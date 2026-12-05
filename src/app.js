'use strict';

const express = require('express');
const data = require('./data');
const { createCountryService } = require('./services/countries');
const { getStats } = require('./services/stats');
const { compareCountries } = require('./services/compare');
const { HttpError, NotFoundError } = require('./errors');

const startedAt = Date.now();

function createApp({ countries = data.countries, geo = data.geo } = {}) {
  const app = express();
  const service = createCountryService(countries);

  app.disable('x-powered-by');

  app.get('/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'atlas-api',
      countries: countries.length,
      uptimeSeconds: Math.round((Date.now() - startedAt) / 1000),
    });
  });

  app.get('/countries', (req, res) => {
    res.json(service.list(req.query));
  });

  app.get('/countries/:code', (req, res) => {
    const country = service.getByCode(req.params.code);
    if (!country) throw new NotFoundError(`País no encontrado: ${req.params.code}`);
    res.json(country);
  });

  app.get('/countries/:code/neighbors', (req, res) => {
    const neighbors = service.neighbors(req.params.code);
    if (!neighbors) throw new NotFoundError(`País no encontrado: ${req.params.code}`);
    res.json(neighbors);
  });

  app.get('/regions', (req, res) => {
    res.json(service.regions());
  });

  app.get('/stats', (req, res) => {
    res.json(getStats(countries, req.query));
  });

  app.get('/compare', (req, res) => {
    res.json(compareCountries(service, req.query.a, req.query.b));
  });

  app.get('/geo', (req, res) => {
    res.set('Cache-Control', 'public, max-age=86400');
    res.json(geo);
  });

  app.use((req, res) => {
    res.status(404).json({ error: `Ruta no encontrada: ${req.method} ${req.path}` });
  });

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err instanceof HttpError) {
      return res.status(err.status).json({ error: err.message });
    }
    console.error(err);
    return res.status(500).json({ error: 'Error interno del servidor' });
  });

  return app;
}

module.exports = { createApp };
