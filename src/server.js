'use strict';

const { createApp } = require('./app');

const PORT = Number(process.env.PORT) || 4000;

const server = createApp().listen(PORT, () => {
  console.log(`atlas-api escuchando en http://localhost:${PORT}`);
});

function shutdown(signal) {
  console.log(`${signal} recibido, cerrando atlas-api...`);
  server.close(() => process.exit(0));
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
