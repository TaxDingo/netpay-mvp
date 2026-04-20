# NetPay MVP — Aplicación de Cobro

MVP funcional de una aplicación de cobro con integración a NetPay Checkout.

## Stack

- **Backend**: Node.js + Express
- **Frontend**: React + Vite + React Router
- **Contenedores**: Docker + Docker Compose

## Arquitectura

```
Usuario → Frontend (React) → Backend (Express) → NetPay API
                                  ↑
                            Webhook (async)
```

## Requisitos

- Node.js 20+ (para desarrollo local)
- Docker + Docker Compose (para correr todo con un solo comando)

## 🚀 Inicio rápido con Docker

```bash
# 1. Clona o entra al proyecto
cd netpay-mvp

# 2. Copia el archivo de variables de entorno
cp backend/.env.example backend/.env
# Edita backend/.env y pon tus llaves reales de NetPay

# 3. Levanta todo
docker compose up --build

# 4. Abre tu navegador
# Frontend: http://localhost:5173
# Backend:  http://localhost:3001/health
```

## 🧪 Modo DEMO

Si no pones llaves reales (o usas los placeholders), el sistema entra automáticamente en **modo demo**:
- No llama a la API real de NetPay
- Simula un widget de pago donde puedes elegir el resultado
- Perfecto para ver el flujo completo sin configurar nada

## 💻 Desarrollo local (sin Docker)

**Backend:**
```bash
cd backend
npm install
npm run dev
```

**Frontend** (en otra terminal):
```bash
cd frontend
npm install
npm run dev
```

## 📋 Endpoints del Backend

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/checkout` | Crea sesión de pago en NetPay |
| GET | `/api/orders/:id` | Consulta estado de orden |
| GET | `/api/orders` | Lista todas las órdenes |
| POST | `/api/webhook/netpay` | Recibe notificaciones de NetPay |
| POST | `/api/demo/simular-pago` | [DEMO] Simula resultado de pago |
| GET | `/health` | Health check |

## 🔐 Variables de entorno

Ver `backend/.env.example` para la lista completa.

**IMPORTANTE**: Nunca commitees `.env` al repo. Nunca compartas `NETPAY_SECRET_KEY`.

## 📦 Lógica de MSI

Los planes de Meses Sin Intereses se activan automáticamente según el monto:

| Monto MXN | Planes disponibles |
|---|---|
| ≤ $500 | Sin MSI |
| $501 - $1,500 | 3, 6 |
| $1,501 - $3,000 | 3, 6, 9 |
| > $3,000 | 3, 6, 9, 12, 18 |

## 🌐 Despliegue gratuito

Ver la sección "Despliegue" al final del README del proyecto completo.
Opciones recomendadas: **Railway**, **Render**, **Fly.io**.

## ⚠️ Para producción, revisa:

1. Cambiar `NETPAY_ENV=production` y usar llaves `sk_live_*`
2. Reemplazar el store en memoria por una BD real (PostgreSQL, MongoDB)
3. Implementar autenticación en `/api/orders` (actualmente es público)
4. Configurar `CORS` restringido al dominio del frontend
5. Añadir logging estructurado (Winston, Pino)
6. Configurar `NETPAY_WEBHOOK_SECRET` real desde el panel de NetPay
7. Validar la ruta y nombre de campos en la doc oficial de NetPay
