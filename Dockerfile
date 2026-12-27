# Development image: Node and the locked dependencies. compose.yaml mounts the source over /app.
# Keep the major version in step with .nvmrc, which CI reads.
FROM node:24-slim

RUN mkdir /app && chown node:node /app
WORKDIR /app
USER node

COPY --chown=node:node package.json package-lock.json ./
RUN npm ci

COPY --chown=node:node . .
