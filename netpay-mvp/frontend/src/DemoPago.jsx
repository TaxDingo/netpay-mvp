import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export default function DemoPago() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const orderId = params.get('order');
  const [orden, setOrden] = useState(null);
  const [procesando, setProcesando] = useState(false);

  useEffect(() => {
    if (!orderId) return;
    fetch(`${API_URL}/api/orders/${orderId}`)
      .then(r => r.json())
      .then(setOrden)
      .catch(console.error);
  }, [orderId]);

  const simular = async (resultado) => {
    setProcesando(true);
    try {
      await fetch(`${API_URL}/api/demo/simular-pago`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, resultado })
      });
      // Simulamos latencia real de una pasarela
      setTimeout(() => {
        navigate(`/resultado?order=${orderId}`);
      }, 800);
    } catch (err) {
      console.error(err);
      setProcesando(false);
    }
  };

  if (!orden) {
    return (
      <div className="demo-wrap">
        <div className="demo-card">
          <p style={{ textAlign: 'center', color: '#666' }}>Cargando orden…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="demo-wrap">
      <div className="demo-card">
        <div className="demo-note">
          🧪 MODO DEMO — Este es un simulador del widget de NetPay.
          En producción aquí se mostraría el formulario real con validación de tarjeta.
        </div>

        <div className="demo-header">
          <div className="demo-merchant">Mi Comercio · Pago seguro</div>
          <div className="demo-amount">
            ${Number(orden.monto).toLocaleString('es-MX', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2
            })}
          </div>
          <div className="demo-concept">{orden.concepto}</div>
          {orden.msiDisponibles?.length > 0 && (
            <div style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: '#666' }}>
              Disponible: {orden.msiDisponibles.join(', ')} meses sin intereses
            </div>
          )}
        </div>

        <div className="demo-actions">
          <button
            className="btn btn-accent"
            onClick={() => simular('aprobado')}
            disabled={procesando}
          >
            {procesando ? 'Procesando…' : '✓ Simular pago APROBADO'}
          </button>
          <button
            className="btn btn-ghost"
            onClick={() => simular('rechazado')}
            disabled={procesando}
          >
            ✕ Simular pago RECHAZADO
          </button>
          <button
            className="btn btn-ghost"
            onClick={() => simular('pendiente')}
            disabled={procesando}
            style={{ fontSize: '0.8rem', opacity: 0.7 }}
          >
            ⏳ Simular pago PENDIENTE
          </button>
        </div>

        <div style={{
          marginTop: '1.5rem',
          paddingTop: '1rem',
          borderTop: '1px dashed #e0e0e0',
          fontFamily: 'JetBrains Mono, monospace',
          fontSize: '0.7rem',
          color: '#888',
          textAlign: 'center'
        }}>
          Order ID: {orderId}
        </div>
      </div>
    </div>
  );
}
