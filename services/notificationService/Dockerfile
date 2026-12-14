FROM node:20
ARG DEPENDENCIES
ENV BROKER_URL="mqtt://haproxy:1883"
WORKDIR /services/notificationService
COPY . .
RUN npm install
CMD ["node", "notifications.js"]
EXPOSE 3001