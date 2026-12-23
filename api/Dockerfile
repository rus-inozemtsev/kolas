# https://elysiajs.com/patterns/deploy.html#docker
FROM oven/bun:1.5.0 AS build
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY tsconfig.json ./
COPY src ./src
ENV NODE_ENV=production
RUN bun build --compile --minify-whitespace --minify-syntax --outfile server src/index.ts

FROM gcr.io/distroless/base-debian12:nonroot
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/server ./server
COPY drizzle ./drizzle
EXPOSE 3000
CMD ["./server"]
