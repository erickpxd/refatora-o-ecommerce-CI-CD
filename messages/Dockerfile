FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
COPY prisma ./prisma
RUN npm ci
COPY . .
RUN npx prisma generate && npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nestjs
COPY --from=builder --chown=nestjs:nodejs /app/package*.json ./
COPY --from=builder --chown=nestjs:nodejs /app/dist ./dist
COPY --from=builder --chown=nestjs:nodejs /app/prisma ./prisma
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=builder --chown=nestjs:nodejs /app/node_modules/.prisma ./node_modules/.prisma
USER nestjs
EXPOSE 3002
CMD ["sh", "-c", "npx prisma migrate deploy && exec node ${QATU_TELEMETRY_PRELOAD:+--require} ${QATU_TELEMETRY_PRELOAD:+\"$QATU_TELEMETRY_PRELOAD\"} dist/main.js"]
