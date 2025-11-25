FROM cgr.dev/chainguard/node as base

FROM base AS deps
WORKDIR /app

USER root
RUN npm install -g yarn

COPY package.json yarn.lock /app/

RUN yarn install --frozen-lockfile

FROM deps AS builder
WORKDIR /app
COPY . .

RUN yarn build

FROM deps AS runner
WORKDIR /app

USER node

COPY --from=builder --chown=node:node /app/.next ./.next
COPY --from=builder --chown=node:node /app/node_modules ./node_modules
COPY --from=builder --chown=node:node /app/package.json ./package.json

EXPOSE 3000

ENV PORT=3000

ENTRYPOINT ["yarn"]
CMD ["start"]