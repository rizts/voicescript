# --- API Dockerfile ---
FROM node:20-slim AS builder
WORKDIR /app
COPY package*.json ./
COPY apps/api/package*.json ./apps/api/
RUN npm install
COPY . .
RUN npx prisma generate --schema=apps/api/prisma/schema.prisma
RUN npm run build -w api

FROM node:20-slim AS runner
WORKDIR /app

# Install OpenSSL 1.1.x or 3.x dependencies
RUN apt-get update -y && apt-get install -y openssl ca-certificates && rm -rf /var/lib/apt/lists/*

COPY --from=builder /app/package*.json ./
COPY --from=builder /app/apps/api/package*.json ./apps/api/
# In monorepo, some dev deps are needed for build-time/seed-time tasks like tsx/ts-node
RUN npm install -w api 
COPY --from=builder /app/apps/api/dist ./apps/api/dist
COPY --from=builder /app/apps/api/prisma ./apps/api/prisma
COPY --from=builder /app/apps/api/entrypoint.sh ./apps/api/entrypoint.sh

RUN chmod +x ./apps/api/entrypoint.sh

WORKDIR /app/apps/api
RUN npx prisma generate

EXPOSE 3001
ENTRYPOINT ["./entrypoint.sh"]
