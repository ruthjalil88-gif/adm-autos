FROM node:20-slim

WORKDIR /app

ENV DATABASE_URL="file:/data/dev.db"
ENV JWT_SECRET="adm-autos-secret-key-change-in-production"

# OpenSSL is required by Prisma Client
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*

# Copy package files and install dependencies (including dev deps needed for build)
COPY package.json package-lock.json ./
RUN npm ci --include=dev

# Copy source code
COPY . .

# Generate Prisma client and build Next.js
RUN npx prisma generate && npm run build

# Enable production mode only for runtime
ENV NODE_ENV=production

EXPOSE 3000

# Create DB tables, seed initial data, then start
CMD ["sh", "-c", "npx prisma db push --skip-generate && npm run seed && npx next start -p ${PORT:-3000}"]
