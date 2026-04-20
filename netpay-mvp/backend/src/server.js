require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();

// El webhook DEBE ir antes de express.json() para preservar el body raw
app.use('/api', require('./routes/webhook'));

// CORS abierto para MVP (en producción restringe al dominio del frontend)
app.use(cors({
  origin: [
    process.env.FRONTEND_URL,
    'http://localhost:5173',
    'http://localhost:3000'
  ].filter(Boolean)
}));

app.use(express.json({ limit: '1mb' }));

// Rutas principales
app.use('/api', require('./routes/checkout'));

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    env: process.env.NETPAY_ENV,
    timestamp: new Date().toISOString()
  });
});

// Error handler global
app.use((err, req, res, next) => {
  console.error('[Error]', err);
  res.status(500).json({ error: 'Error interno del servidor' });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`
╔══════════════════════════════════════════════╗
║       NetPay MVP Backend - Iniciado          ║
╠══════════════════════════════════════════════╣
║  Puerto:      ${String(PORT).padEnd(31)}║
║  Entorno:     ${String(process.env.NETPAY_ENV || 'no-config').padEnd(31)}║
║  Frontend:    ${String(process.env.FRONTEND_URL || '').padEnd(31)}║
╚══════════════════════════════════════════════╝
  `);
});
