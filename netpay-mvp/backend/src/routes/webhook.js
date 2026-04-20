const express = require('express');
const crypto = require('crypto');
const store = require('../config/store');

const router = express.Router();

/**
 * Verifica la firma HMAC-SHA256 del webhook.
 * Esto garantiza que el evento viene realmente de NetPay.
 */
function verificarFirma(rawBody, firmaRecibida) {
  if (!firmaRecibida) return false;
  
  const firmaCalculada = crypto
    .createHmac('sha256', process.env.NETPAY_WEBHOOK_SECRET)
    .update(rawBody)
    .digest('hex');
  
  try {
    return crypto.timingSafeEqual(
      Buffer.from(firmaCalculada),
      Buffer.from(firmaRecibida)
    );
  } catch {
    return false;
  }
}

/**
 * POST /api/webhook/netpay
 * Recibe notificaciones asíncronas de NetPay.
 * CRITICAL: express.raw() debe aplicarse aquí para preservar el body crudo
 */
router.post('/webhook/netpay',
  express.raw({ type: 'application/json' }),
  async (req, res) => {
    const firma = req.headers['x-netpay-signature'] || req.headers['x-signature'];
    
    // En modo demo saltamos la verificación de firma
    const esModoDemo = process.env.NETPAY_WEBHOOK_SECRET === 'whsec_local_testing_only';
    
    if (!esModoDemo && !verificarFirma(req.body, firma)) {
      console.warn('[Webhook] ⚠️  Firma inválida - posible intento de fraude');
      return res.status(401).send('Invalid signature');
    }

    let event;
    try {
      event = JSON.parse(req.body.toString());
    } catch {
      return res.status(400).send('Invalid JSON');
    }

    // Idempotencia: si ya procesamos este evento, respondemos OK sin reprocesar
    if (event.id && store.processedEvents.has(event.id)) {
      console.log(`[Webhook] Evento ${event.id} ya procesado (idempotencia)`);
      return res.status(200).send('OK');
    }

    const { type, data } = event;
    console.log(`[Webhook] Recibido: ${type} - Order: ${data?.orderId}`);

    switch (type) {
      case 'payment.succeeded':
      case 'charge.succeeded':
        store.actualizarOrden(data.orderId, {
          status: 'paid',
          transactionId: data.transactionId,
          paidAt: new Date().toISOString(),
          paymentMethod: data.paymentMethod
        });
        break;

      case 'payment.failed':
      case 'charge.failed':
        store.actualizarOrden(data.orderId, {
          status: 'failed',
          declineReason: data.declineReason
        });
        break;

      case 'payment.pending':
        store.actualizarOrden(data.orderId, { status: 'pending' });
        break;

      default:
        console.log(`[Webhook] Evento no manejado: ${type}`);
    }

    if (event.id) store.processedEvents.add(event.id);
    
    // IMPORTANTE: responder 200 rápidamente, si tardas NetPay reintenta
    res.status(200).send('OK');
  }
);

module.exports = router;
