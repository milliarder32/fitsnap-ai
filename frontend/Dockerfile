FROM node:18-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci --only=production || true
COPY . .
RUN npm run build || true
EXPOSE 3000
CMD ["npx", "serve", "-s", "dist", "-l", "3000"]
