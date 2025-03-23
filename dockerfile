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

# --- Frontend Setup ---
FROM nginx:alpine AS frontend
COPY ./nginx.conf /etc/nginx/conf.d/default.conf # Not /etc/nginx/nginx.conf
# Copy built frontend files to Nginx
COPY --from=build /app/dist/apps/frontend/browser /usr/share/nginx/html

# Expose frontend port
EXPOSE 80

# Start Nginx server
CMD ["nginx", "-g", "daemon off;"]
