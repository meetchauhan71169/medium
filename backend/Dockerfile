FROM node:22-alpine AS base
WORKDIR /app

RUN corepack enable

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod=false

COPY src ./src

ENV NODE_ENV=production

FROM base AS api
EXPOSE 5000
CMD ["node", "src/server.js"]

FROM base AS worker
CMD ["node", "src/workers/worker.js"]
