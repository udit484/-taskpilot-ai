FROM node:22-alpine

WORKDIR /app

# Upgrade Alpine packages and install Prisma's OpenSSL dependency
RUN apk upgrade --no-cache && apk add --no-cache openssl

# Update npm bundled inside the Node image
RUN npm install -g npm@latest

COPY package*.json ./

RUN npm ci

COPY prisma ./prisma

RUN npx prisma generate

COPY src ./src

EXPOSE 4000

CMD ["sh", "-c", "npx prisma db push && node src/server.js"]
