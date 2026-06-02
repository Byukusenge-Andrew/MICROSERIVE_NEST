# Build from repository root:
#   docker build -f apps/vehicle-service/Dockerfile -t xzw-vehicle-service .

ARG NODE_VERSION=20-alpine

FROM node:${NODE_VERSION} AS builder
WORKDIR /app

COPY package.json package-lock.json ./
COPY nest-cli.json tsconfig.json ./
COPY apps ./apps
COPY libs ./libs
COPY proto ./proto

RUN npm ci
RUN npx nest build common && npx nest build vehicle-service

FROM node:${NODE_VERSION} AS production
WORKDIR /app

ENV NODE_ENV=production

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/proto ./proto

EXPOSE 50053

CMD ["node", "dist/apps/vehicle-service/main.js"]
