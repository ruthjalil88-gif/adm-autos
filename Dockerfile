FROM node:20-alpine

WORKDIR /app

ENV NODE_ENV=production
ENV DATABASE_URL="file:/data/dev.db"
ENV JWT_SECRET="adm-autos-secret-key-change-in-production"

# Copy package files and install dependencies
COPY package.json package-lock.json ./
RUN npm ci

# Copy source code
COPY . .

# Generate Prisma client and build Next.js
RUN npx prisma generate && npm run build

EXPOSE 3000

# Create DB tables, seed initial data, then start
CMD ["sh", "-c", "npx prisma db push --skip-generate && npm run seed && next start -p ${PORT:-3000}"]
