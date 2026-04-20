const express = require('express');
const rateLimit = require('express-rate-limit');
const { crearCheckout, calcularMSI } = require('../services/netpayService');
const store = require('../config/store');

const router = express.Router();

// Limitamos intentos de checkout por IP
const checkoutLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { error: 'Demasiados intentos, espera un momento' }
});

/**
 * POST /api/checkout
 * Crea una sesión de pago en NetPay
 */
router.post('/checkout', checkoutLimiter, async (req, res) => {
  try {
    const { monto, concepto, email } = req.body;

    if (!monto || !concepto || !email) {
      return res.status(400).json({ error: 'Faltan campos: monto, concepto, email' });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'Email inválido' });
    }

    const orderId = `ORD-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    
    // Si no hay llaves reales, simulamos la respuesta para demo
    const usandoLlavesFake = process.env.NETPAY_SECRET_KEY?.includes('PLACEHOLDER');
    
    let session;
    if (usandoLlavesFake) {
      // MODO DEMO: simulamos respuesta de NetPay
      session = {
        checkoutId: `chk_demo_${Date.now()}`,
        checkoutUrl: `${process.env.FRONTEND_URL}/demo-pago?order=${orderId}`,
        status: 'pending'
      };
      console.log('⚠️  MODO DEMO - Usando llaves placeholder');
    } else {
      session = await crearCheckout({ monto, concepto, orderId, email });
    }

    store.crearOrden(orderId, {
      orderId,
      monto: Number(monto),
      concepto,
      email,
      msiDisponibles: calcularMSI(monto),
      checkoutId: session.checkoutId,
      demo: usandoLlavesFake
    });

    res.json({
      orderId,
      checkoutUrl: session.checkoutUrl,
      checkoutId: session.checkoutId,
      publicKey: process.env.NETPAY_PUBLIC_KEY,
      msi: calcularMSI(monto),
      demo: usandoLlavesFake
    });
  } catch (error) {
    console.error('[Checkout] Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/orders/:orderId
 * Consulta el estado de una orden
 */
router.get('/orders/:orderId', (req, res) => {
  const orden = store.obtenerOrden(req.params.orderId);
  if (!orden) return res.status(404).json({ error: 'Orden no encontrada' });
  res.json(orden);
});

/**
 * GET /api/orders
 * Lista todas las órdenes (útil para dashboard de demo)
 */
router.get('/orders', (req, res) => {
  res.json(store.listarOrdenes());
});

/**
 * POST /api/demo/simular-pago
 * Solo en modo demo: simula que el webhook de NetPay confirmó el pago
 */
router.post('/demo/simular-pago', (req, res) => {
  const { orderId, resultado } = req.body;
  const orden = store.obtenerOrden(orderId);
  
  if (!orden) return res.status(404).json({ error: 'Orden no encontrada' });
  
  const statusMap = {
    aprobado: 'paid',
    rechazado: 'failed',
    pendiente: 'pending'
  };
  
  const actualizada = store.actualizarOrden(orderId, {
    status: statusMap[resultado] || 'failed',
    paidAt: resultado === 'aprobado' ? new Date().toISOString() : null
  });
  
  res.json(actualizada);
});

module.exports = router;
