# Shared multi-stage build for NestJS monorepo microservices.
# Build from repo root:
#   docker build -f docker/service.Dockerfile --build-arg NEST_APP=auth-service -t xzw-auth .

ARG NODE_VERSION=20-alpine

FROM node:${NODE_VERSION} AS builder
WORKDIR /app

ARG NEST_APP
RUN test -n "$NEST_APP" || (echo "NEST_APP build-arg is required" && exit 1)

COPY package.json package-lock.json ./
COPY nest-cli.json tsconfig.json ./
COPY apps ./apps
COPY libs ./libs
COPY proto ./proto

RUN npm ci
RUN npx nest build common && npx nest build ${NEST_APP}

FROM node:${NODE_VERSION} AS production
WORKDIR /app

ARG NEST_APP
ENV NODE_ENV=production
ENV NEST_APP=${NEST_APP}

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/proto ./proto

CMD ["sh", "-c", "node dist/apps/$NEST_APP/main.js"]
