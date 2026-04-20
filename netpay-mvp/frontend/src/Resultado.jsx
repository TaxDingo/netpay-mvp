import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const statusConfig = {
  paid: {
    badge: 'status-paid',
    label: '✓ Pago aprobado',
    title: '¡Pago exitoso!',
    sub: 'La transacción se procesó correctamente y recibirás un recibo por correo.'
  },
  failed: {
    badge: 'status-failed',
    label: '✕ Pago rechazado',
    title: 'No pudimos procesar tu pago',
    sub: 'La tarjeta fue rechazada por el banco emisor. Intenta con otra tarjeta.'
  },
  pending: {
    badge: 'status-pending',
    label: '⏳ Pago pendiente',
    title: 'Pago en revisión',
    sub: 'Tu pago está siendo validado. Te notificaremos por correo cuando se confirme.'
  }
};

export default function Resultado() {
  const [params] = useSearchParams();
  const orderId = params.get('order');
  const [orden, setOrden] = useState(null);

  useEffect(() => {
    if (!orderId) return;
    // Hacemos polling ligero por si el webhook llega con latencia
    const fetchOrden = () => {
      fetch(`${API_URL}/api/orders/${orderId}`)
        .then(r => r.json())
        .then(setOrden)
        .catch(console.error);
    };
    fetchOrden();
    const interval = setInterval(fetchOrden, 2000);
    return () => clearInterval(interval);
  }, [orderId]);

  if (!orden) {
    return (
      <div className="resultado-wrap">
        <div className="resultado-card">
          <p>Cargando…</p>
        </div>
      </div>
    );
  }

  const config = statusConfig[orden.status] || statusConfig.pending;

  return (
    <div className="resultado-wrap">
      <div className="resultado-card">
        <div className={`status-badge ${config.badge}`}>
          {config.label}
        </div>

        <h1 className="resultado-title">{config.title}</h1>
        <p className="resultado-sub">{config.sub}</p>

        <div className="resultado-details">
          <div>
            <span>Orden</span>
            <span>{orden.orderId}</span>
          </div>
          <div>
            <span>Monto</span>
            <span>${Number(orden.monto).toFixed(2)} MXN</span>
          </div>
          <div>
            <span>Concepto</span>
            <span style={{ maxWidth: '60%', textAlign: 'right' }}>{orden.concepto}</span>
          </div>
          <div>
            <span>Email</span>
            <span>{orden.email}</span>
          </div>
          {orden.transactionId && (
            <div>
              <span>Transacción</span>
              <span>{orden.transactionId}</span>
            </div>
          )}
          {orden.paidAt && (
            <div>
              <span>Pagado</span>
              <span>{new Date(orden.paidAt).toLocaleString('es-MX')}</span>
            </div>
          )}
        </div>

        <Link to="/" className="btn btn-ghost" style={{ textDecoration: 'none' }}>
          ← Nuevo cobro
        </Link>
      </div>
    </div>
  );
}
