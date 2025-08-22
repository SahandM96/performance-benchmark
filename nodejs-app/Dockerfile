FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY . .

# Expose port 8080 (will be mapped from 3000)
EXPOSE 8080

# Set environment variable to use port 8080
ENV PORT=8080

# Start the application
CMD ["npm", "start"] 