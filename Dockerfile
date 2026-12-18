FROM node:24-slim AS compile
WORKDIR /service
COPY package*.json tsconfig.json ./
RUN npm ci
COPY src ./src
RUN npm run build && npm prune --omit=dev

FROM node:24-slim
WORKDIR /service
ENV NODE_ENV=production
COPY --from=compile --chown=node:node /service/node_modules ./node_modules
COPY --from=compile --chown=node:node /service/out ./out
USER node
EXPOSE 3000
CMD ["node", "out/main.js"]
