const axios = require('axios');

/**
 * Autenticación Basic: NetPay usa la secret key como usuario y password vacío.
 * Este es el patrón estándar en la mayoría de pasarelas (Stripe, OpenPay, NetPay).
 */
const authHeader = () => {
  const token = Buffer.from(`${process.env.NETPAY_SECRET_KEY}:`).toString('base64');
  return `Basic ${token}`;
};

const api = axios.create({
  baseURL: process.env.NETPAY_API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  },
  timeout: 15000
});

// Interceptor: agregamos auth en cada request
api.interceptors.request.use((config) => {
  config.headers.Authorization = authHeader();
  return config;
});

/**
 * Calcula planes MSI disponibles según el monto.
 * Regla de negocio: MSI solo aplica si monto > $500 MXN
 */
const calcularMSI = (monto) => {
  const m = Number(monto);
  if (m <= 500) return [];
  if (m <= 1500) return [3, 6];
  if (m <= 3000) return [3, 6, 9];
  return [3, 6, 9, 12, 18];
};

/**
 * Crea una sesión de checkout en NetPay.
 * El resultado incluye una URL donde redirigir al usuario.
 */
async function crearCheckout({ monto, concepto, orderId, email }) {
  if (!monto || Number(monto) <= 0) {
    throw new Error('Monto inválido');
  }

  const payload = {
    amount: Number(monto).toFixed(2),
    currency: 'MXN',
    orderId,
    description: concepto,
    customer: { email },
    paymentMethods: ['card'],
    installments: calcularMSI(monto),
    redirectUrl: `${process.env.FRONTEND_URL}/resultado?order=${orderId}`,
    webhookUrl: `${process.env.APP_URL}/api/webhook/netpay`
  };

  try {
    const { data } = await api.post('/checkout', payload);
    return data;
  } catch (err) {
    const status = err.response?.status;
    const detail = err.response?.data;
    console.error('[NetPay] Error checkout:', status, detail);
    
    // Mapeo de errores comunes NetPay
    const errorMap = {
      401: 'Credenciales inválidas - revisa tus llaves',
      402: 'Pago rechazado',
      422: 'Datos de la petición inválidos',
      429: 'Demasiadas peticiones - espera un momento'
    };
    
    throw new Error(errorMap[status] || detail?.message || 'Error al crear checkout');
  }
}

/**
 * Consulta el estado de una transacción.
 * Útil cuando el usuario regresa del checkout y queremos verificar el estado real.
 */
async function consultarTransaccion(transactionId) {
  try {
    const { data } = await api.get(`/transactions/${transactionId}`);
    return data;
  } catch (err) {
    console.error('[NetPay] Error consulta:', err.response?.data);
    throw new Error('No se pudo consultar la transacción');
  }
}

module.exports = { crearCheckout, consultarTransaccion, calcularMSI };
