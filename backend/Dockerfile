# Stage 1: Build application
FROM node:22-alpine AS build

WORKDIR /app

RUN apk upgrade --no-cache && apk add --no-cache openssl

COPY package*.json ./
RUN npm ci

COPY prisma ./prisma
RUN npx prisma generate

COPY src ./src

# Stage 2: Minimal production runtime (no npm)
FROM alpine:3.23 AS runtime

RUN apk upgrade --no-cache \
    && apk add --no-cache openssl libstdc++ libgcc

WORKDIR /app

# Copy only the Node.js runtime, not npm
COPY --from=build /usr/local/bin/node /usr/local/bin/node

# Copy application and generated Prisma dependencies
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/prisma ./prisma
COPY --from=build /app/src ./src
COPY --from=build /app/package.json ./package.json

EXPOSE 4000

CMD ["sh", "-c", "node ./node_modules/prisma/build/index.js db push && node src/server.js"]
