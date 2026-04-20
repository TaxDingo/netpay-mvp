/**
 * Store en memoria simple para el MVP.
 * En producción, reemplaza con PostgreSQL, MongoDB, etc.
 */
const orders = new Map();
const processedEvents = new Set(); // para idempotencia de webhooks

module.exports = {
  orders,
  processedEvents,
  
  crearOrden(orderId, data) {
    orders.set(orderId, {
      ...data,
      status: 'pending',
      createdAt: new Date().toISOString()
    });
  },
  
  actualizarOrden(orderId, updates) {
    const orden = orders.get(orderId);
    if (!orden) return null;
    orders.set(orderId, { ...orden, ...updates, updatedAt: new Date().toISOString() });
    return orders.get(orderId);
  },
  
  obtenerOrden(orderId) {
    return orders.get(orderId) || null;
  },
  
  listarOrdenes() {
    return Array.from(orders.values()).reverse();
  }
};
