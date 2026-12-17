# PrefUX A/B Testing Application Dockerfile
FROM node:20-alpine

# Working directory
WORKDIR /app

# Zero external npm dependencies required (vanilla Node.js standard library)
COPY . .

# Ensure logs directory exists
RUN mkdir -p backend/logs

# Expose single port for both tester application and researcher /admin dashboard
EXPOSE 3000

# Mountable volume to persist test sessions, surveys, and logs on the host
VOLUME ["/app/backend/logs"]

# Start the application
CMD ["node", "backend/server.js"]
