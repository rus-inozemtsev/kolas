# Built from the root of the repository, because the workspace has one lockfile.
# https://elysiajs.com/patterns/deploy.html#docker
FROM oven/bun:1.5.0 AS build
WORKDIR /app
COPY package.json bun.lock bunfig.toml ./
COPY api/package.json ./api/
COPY sync/package.json ./sync/
COPY web/package.json ./web/
RUN bun install --frozen-lockfile
COPY sync ./sync
COPY api ./api
WORKDIR /app/api
ENV NODE_ENV=production
RUN bun build --compile --minify-whitespace --minify-syntax --outfile server src/index.ts

FROM gcr.io/distroless/base-debian12:nonroot
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/api/server ./server
COPY api/drizzle ./drizzle
EXPOSE 3000
CMD ["./server"]
