# Stage 1: Build
FROM node:20-alpine AS builder
WORKDIR /app

# Copy dependency files
COPY package*.json ./
COPY prisma ./prisma

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Generate Prisma Client (standard location)
ENV DATABASE_URL="postgresql://dummy:dummy@localhost:5432/dummy"
RUN npx prisma generate

# Build the application
RUN npm run build

# Stage 2: Production
FROM node:20-alpine AS runner
WORKDIR /app

# Create non-root user
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nestjs

# Copy package files
COPY --from=builder --chown=nestjs:nodejs /app/package*.json ./

# Copy compiled code
COPY --from=builder --chown=nestjs:nodejs /app/dist ./dist

# Copy prisma directory (needed for migrations)
COPY --from=builder --chown=nestjs:nodejs /app/prisma ./prisma

# Install production dependencies
RUN npm ci --omit=dev && npm cache clean --force

# --- CORRECTION ---
# Remove the old 'generated' copy.
# Copy the standard Prisma engine location instead:
COPY --from=builder --chown=nestjs:nodejs /app/node_modules/.prisma ./node_modules/.prisma
# ------------------

# Switch user
USER nestjs

EXPOSE 3000

# Start script
CMD ["sh", "-c", "npx prisma migrate deploy && exec node ${QATU_TELEMETRY_PRELOAD:+--require} ${QATU_TELEMETRY_PRELOAD:+\"$QATU_TELEMETRY_PRELOAD\"} dist/src/main.js"]
