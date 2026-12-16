FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app/server
COPY server/package.json server/package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY server/src ./src
COPY server/schema.sql ./schema.sql
WORKDIR /app
COPY index.html app.js auth.js styles.css auth.css sw.js manifest.webmanifest icon.svg icon-192.png icon-512.png ./public/
WORKDIR /app/server
ENV STATIC_ROOT=/app/public
EXPOSE 3000
USER node
CMD ["sh", "-c", "node src/migrate.js && node src/server.js"]
