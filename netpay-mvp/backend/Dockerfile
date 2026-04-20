FROM node:20-alpine

WORKDIR /app

# Primero copiamos solo package*.json para aprovechar la caché de Docker
COPY package*.json ./
RUN npm install --omit=dev

COPY src ./src

EXPOSE 3001

# Usuario no-root por seguridad
RUN addgroup -S app && adduser -S app -G app
USER app

CMD ["node", "src/server.js"]
