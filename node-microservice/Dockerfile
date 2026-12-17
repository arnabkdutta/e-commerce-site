FROM node:18-alpine AS base
WORKDIR /app

FROM base AS builder
COPY package*.json ./
RUN npm ci --only=production

FROM base AS runtime
COPY --from=builder /app/node_modules ./node_modules
COPY . .

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:5000/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

CMD ["npm", "start"]
