# Built from the root of the repository, because the workspace has one lockfile.
# https://nextjs.org/docs/app/api-reference/config/next-config-js/output
FROM oven/bun:1.5.0-slim AS bun

FROM node:24-slim AS build
COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json bun.lock bunfig.toml ./
COPY api/package.json ./api/
COPY sync/package.json ./sync/
COPY web/package.json ./web/
RUN bun install --frozen-lockfile
COPY sync ./sync
COPY web ./web
WORKDIR /app/web
RUN bun run build

FROM node:24-slim
WORKDIR /app/web
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build --chown=node:node /app/web/.next/standalone /app
COPY --from=build --chown=node:node /app/web/.next/static ./.next/static
COPY --from=build --chown=node:node /app/web/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]
