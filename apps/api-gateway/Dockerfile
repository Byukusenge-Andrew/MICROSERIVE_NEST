# Build from repository root:
#   docker build -f apps/api-gateway/Dockerfile -t xzw-api-gateway .

ARG NODE_VERSION=20-alpine
ARG NEST_APP=api-gateway

FROM node:${NODE_VERSION} AS builder
WORKDIR /app

COPY package.json package-lock.json ./
COPY nest-cli.json tsconfig.json ./
COPY apps ./apps
COPY libs ./libs
COPY proto ./proto

RUN npm ci
RUN npx nest build common && npx nest build api-gateway

FROM node:${NODE_VERSION} AS production
WORKDIR /app

ENV NODE_ENV=production

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/proto ./proto

EXPOSE 3000

CMD ["node", "dist/apps/api-gateway/main.js"]
