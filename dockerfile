# Use Node.js base image
FROM node:20 AS build

# Set working directory inside the container
WORKDIR /app

# Copy the monorepo package.json and install dependencies
COPY package.json package-lock.json ./
COPY nx.json ./
COPY tsconfig.base.json ./
COPY . .

# Install dependencies
RUN npm install

# Build backend and frontend
RUN npm run build:backend
RUN npm run build:frontend

# --- Backend Setup ---
FROM node:20 AS backend
WORKDIR /app
COPY --from=build /app /app
EXPOSE 3100
CMD ["node", "dist/apps/backend/main.js"]

# --- Frontend Setup ---
FROM nginx:alpine AS frontend
COPY --from=build /app/dist/apps/frontend/browser /usr/share/nginx/html
EXPOSE 4200
CMD ["nginx", "-g", "daemon off;"]
