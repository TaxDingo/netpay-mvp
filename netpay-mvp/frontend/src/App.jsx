import { useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

function calcularMSI(monto) {
  const m = Number(monto);
  if (m <= 500) return [];
  if (m <= 1500) return [3, 6];
  if (m <= 3000) return [3, 6, 9];
  return [3, 6, 9, 12, 18];
}

export default function App() {
  const [form, setForm] = useState({ monto: '', concepto: '', email: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const msiDisponibles = calcularMSI(form.monto);
  const aplicaMSI = msiDisponibles.length > 0;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${API_URL}/api/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form)
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error en el servidor');

      // Redirige al checkout (en modo demo es una página simulada)
      window.location.href = data.checkoutUrl;
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="shell">
      <header className="header">
        <div className="logo">
          <div className="logo-mark">N</div>
          <span>NetPay<em>.mvp</em></span>
        </div>
        <div className="env-tag">● Sandbox</div>
      </header>

      <section className="intro-block">
        <div className="eyebrow">Pasarela de pago · MVP</div>
        <h1 className="headline">
          Cobra en línea,<br/>
          <em>sin fricción.</em>
        </h1>
        <p className="lede">
          Integración directa con NetPay Checkout. Genera una sesión de pago segura,
          procesa con tarjeta y recibe confirmación automática vía webhook.
        </p>

        <div className="features">
          <div className="feature">
            <div className="feature-num">01</div>
            <div>
              <div className="feature-title">Tokenización PCI-DSS</div>
              <div className="feature-desc">
                El widget hospedado de NetPay maneja los datos de tarjeta.
                Tu servidor jamás toca información sensible.
              </div>
            </div>
          </div>
          <div className="feature">
            <div className="feature-num">02</div>
            <div>
              <div className="feature-title">Webhooks firmados</div>
              <div className="feature-desc">
                Verificación HMAC-SHA256 garantiza la autenticidad de cada
                notificación de estado de pago.
              </div>
            </div>
          </div>
          <div className="feature">
            <div className="feature-num">03</div>
            <div>
              <div className="feature-title">Meses sin intereses</div>
              <div className="feature-desc">
                Planes de 3 a 18 MSI activados automáticamente
                cuando el monto supera $500 MXN.
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="form-wrap">
        <div className="card">
          <div className="card-label">Nueva transacción</div>
          <h2 className="card-title">Crear cobro</h2>
          <div className="card-divider" />

          <form onSubmit={handleSubmit}>
            {error && <div className="error">⚠ {error}</div>}

            <div className="field">
              <label className="field-label">Monto</label>
              <div className="amount-wrap">
                <input
                  className="input input-amount"
                  type="number"
                  name="monto"
                  step="0.01"
                  min="1"
                  placeholder="0.00"
                  value={form.monto}
                  onChange={handleChange}
                  required
                />
                <span className="amount-currency">MXN</span>
              </div>
              <div className="field-hint">Monto mínimo: $1.00 MXN</div>
            </div>

            {aplicaMSI && (
              <div className="msi-badge">
                <span className="msi-icon">✦</span>
                <div className="msi-text">
                  <strong>Meses sin intereses disponibles</strong>
                  <div className="msi-chips">
                    {msiDisponibles.map(m => (
                      <span key={m} className="msi-chip">{m} MSI</span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="field">
              <label className="field-label">Concepto</label>
              <input
                className="input"
                type="text"
                name="concepto"
                placeholder="Ej. Consultoría técnica · Mayo"
                value={form.concepto}
                onChange={handleChange}
                maxLength={100}
                required
              />
            </div>

            <div className="field">
              <label className="field-label">Email del cliente</label>
              <input
                className="input"
                type="email"
                name="email"
                placeholder="cliente@correo.com"
                value={form.email}
                onChange={handleChange}
                required
              />
              <div className="field-hint">Se usará para enviar el recibo</div>
            </div>

            <button type="submit" className="btn" disabled={loading}>
              {loading ? 'Procesando…' : (
                <>Continuar al pago <span className="btn-arrow">→</span></>
              )}
            </button>

            <div className="security-note">
              <span className="dot"></span>
              Conexión TLS · Datos encriptados extremo a extremo
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
