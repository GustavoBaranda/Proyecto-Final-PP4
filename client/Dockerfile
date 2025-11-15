# Multi-stage Dockerfile for the Vite React frontend
FROM node:18-alpine AS build
WORKDIR /app

# Accept API_URL and NODE_ENV as build arguments (defaults for local dev)
ARG REACT_APP_API_URL=http://localhost:8000
ARG NODE_ENV=development
ENV REACT_APP_API_URL=$REACT_APP_API_URL
ENV NODE_ENV=$NODE_ENV

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:stable-alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
