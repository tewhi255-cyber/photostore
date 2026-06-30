FROM node:20-alpine AS builder

WORKDIR /app/client
COPY Client/package.json ./
RUN npm install
COPY Client/ ./
RUN npm run build

FROM node:20-alpine

WORKDIR /app

COPY Server/package.json ./Server/
RUN cd Server && npm install --production

COPY Server/ ./Server/
COPY --from=builder /app/client/dist ./Server/public

ENV PORT=7860
EXPOSE 7860

WORKDIR /app/Server
CMD node server.js
