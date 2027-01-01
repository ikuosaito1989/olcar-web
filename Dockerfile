# Permanent service closure: do not build or ship the old Nuxt application.
FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production PORT=8080 HOST=0.0.0.0
COPY shutdown/index.html shutdown/server.mjs ./shutdown/
COPY public/logo.webp ./public/logo.webp
USER node
EXPOSE 8080
CMD ["node", "shutdown/server.mjs"]
