FROM node:22-alpine AS build
WORKDIR /app

ENV NODE_ENV=development

COPY frontend/package.json frontend/pnpm-lock.yaml ./
RUN corepack enable && pnpm install --frozen-lockfile --prod=false

COPY frontend/ ./
RUN pnpm build

FROM nginx:alpine

ARG NGINX_CONF=infra/nginx/nginx.local.conf

COPY --from=build /app/dist /usr/share/nginx/html
COPY ${NGINX_CONF} /etc/nginx/conf.d/default.conf

EXPOSE 80