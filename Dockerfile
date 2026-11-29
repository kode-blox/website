# syntax=docker/dockerfile:1.7

ARG NODE_VERSION=26.13.0
ARG NGINX_VERSION=1.30.7

FROM docker.io/node:${NODE_VERSION}-trixie-slim AS builder

USER node
RUN mkdir -p /home/node/workspace/website
WORKDIR /home/node/workspace/website

COPY --chown=node:node package.json package-lock.json ./
RUN npm ci --ignore-scripts

ARG DOCS_SITE

COPY --chown=node:node next.config.js postcss.config.js source.config.ts tsconfig.json ./
COPY --chown=node:node app/ app/
COPY --chown=node:node components/ components/
COPY --chown=node:node lib/ lib/
COPY --from=project-docs --chown=node:node content/docs/ /home/node/workspace/${DOCS_SITE}/docs/content/docs/
COPY --from=project-docs --chown=node:node public/ /home/node/workspace/${DOCS_SITE}/docs/public/

RUN npm run build

FROM docker.io/nginx/nginx-unprivileged:${NGINX_VERSION}-trixie AS production

ARG NGINX_VERSION
ARG DOCS_SITE
ARG DOCS_IMAGE_TITLE=${DOCS_SITE}
ARG DOCS_IMAGE_DESCRIPTION="Static documentation"
ARG DOCS_IMAGE_URL=https://github.com/kode-blox/website

LABEL org.opencontainers.image.authors="Sayak Mukhopadhyay" \
      org.opencontainers.image.url="${DOCS_IMAGE_URL}" \
      org.opencontainers.image.licenses="Apache-2.0" \
      org.opencontainers.image.title="${DOCS_IMAGE_TITLE}" \
      org.opencontainers.image.description="${DOCS_IMAGE_DESCRIPTION}" \
      org.opencontainers.image.base.name="docker.io/nginx/nginx-unprivileged:${NGINX_VERSION}-trixie"

COPY --chown=nginx:nginx --from=builder /home/node/workspace/website/out/ /usr/share/nginx/html/
COPY --chown=nginx:nginx nginx.conf /etc/nginx/conf.d/default.conf

USER nginx
EXPOSE 8080
