FROM node:lts-alpine3.19

RUN apk update && \
    apk add --no-cache \
        ca-certificates \
    rm -rf /var/cache/apk/*

WORKDIR /usr/src/front

COPY package.json ./
COPY yarn.lock ./

RUN yarn install \
  && yarn cache clean

COPY . .

EXPOSE 5173

CMD yarn dev --host
