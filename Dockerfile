FROM oven/bun:1.5-alpine AS build
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
# The address is written into the pages, so changing it needs a new build.
ARG VITE_SITE_URL
RUN bun run build

FROM caddy:2-alpine
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist/client /srv
USER 1000:1000
EXPOSE 8080
