# Use Node.js base image for building the monorepo
FROM node:20 AS build

# Set working directory
WORKDIR /app

# Copy monorepo files
COPY package.json package-lock.json nx.json tsconfig.base.json ./
COPY apps ./apps

# Install dependencies
RUN npm install
RUN rm -rf dist/apps/frontend 
RUN npm install -g http-server
# Build the backend and frontend
RUN npx nx build backend
RUN npx nx build frontend

# --- Backend Setup ---
FROM node:20 AS backend
WORKDIR /app
COPY --from=build /app/dist/apps/backend /app/dist/apps/backend
COPY --from=build /app/package.json /app/
COPY --from=build /app/node_modules /app/node_modules
EXPOSE 3100
CMD ["node", "dist/apps/backend/main.js"]

# --- Frontend Setup (Using http-server) ---
FROM node:20 AS frontend
WORKDIR /app

# Install http-server globally
RUN npm install -g http-server

# Copy built frontend files
COPY --from=build /app/dist/apps/frontend/browser /app

# Expose frontend port
EXPOSE 80

# Serve Angular app with SPA fallback
CMD ["http-server", "-p", "80", "-P",  "http://localhost:80?"]
