# Build. The API URL is baked into the bundle: .env.production, unless the
# VITE_API_URL build argument overrides it.
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json yarn.lock ./
RUN yarn install --frozen-lockfile
COPY . .
ARG VITE_API_URL=""
RUN if [ -z "$VITE_API_URL" ]; then unset VITE_API_URL; fi && yarn build

# Serve: static files from an nginx that runs without root.
FROM nginxinc/nginx-unprivileged:1.27-alpine
COPY docker/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY docker/nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
# Render and most hosts pass the port in $PORT.
ENV PORT=8080
EXPOSE 8080
