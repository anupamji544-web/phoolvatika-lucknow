FROM node:24-alpine

WORKDIR /app

COPY package*.json ./
COPY server/package*.json ./server/
COPY client/package*.json ./client/

RUN npm install --omit=dev && \
    npm --prefix server install --omit=dev && \
    npm --prefix client install

COPY . .

RUN npm --prefix client run build

EXPOSE 5050

ENV NODE_ENV=production
ENV PORT=5050

CMD ["node", "server/index.js"]
