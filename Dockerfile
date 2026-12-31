FROM node:26.15.1

ARG SOURCE_DIR="."
ARG TARGET_DIR="/srv/ensembl-docs-server"

RUN mkdir -p ${TARGET_DIR}

COPY ${SOURCE_DIR} ${TARGET_DIR}

WORKDIR ${TARGET_DIR}

ARG PUBLIC_PATH=/api

RUN npm ci && \
    npm run typecheck && \
    npm test && \
    npm run build

ENV NODE_ENV=production
EXPOSE 3000

CMD ["node", "src/server/index.ts"]
