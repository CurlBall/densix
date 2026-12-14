FROM node:20
ARG DEPENDENCIES
ENV BROKER_URL="mqtt://haproxy:1883"
WORKDIR /services/bookingService
COPY . .
RUN npm install
RUN npm i @guscarljer/densix-dependencies
CMD ["node", "booking.js"]
EXPOSE 4000