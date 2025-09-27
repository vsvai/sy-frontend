FROM node:lts

WORKDIR /app

COPY . .

RUN yarn install

RUN yarn build

CMD ["yarn", "run", "preview"]


# RUN corepack enable

# COPY .npmrc package.json pnpm-lock.yaml ./
# RUN --mount=type=cache,id=pnpm-store,target=/root/.pnpm-store \
#     yarn --frozen-lockfile

# RUN pnpm build

# RUN yarn dev
# FROM nginx:stable-alpine as production-stage

# COPY --from=build-stage /app/dist /usr/share/nginx/html
# EXPOSE 80

# CMD ["nginx", "-g", "daemon off;"]
