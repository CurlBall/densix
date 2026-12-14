FROM node:20
ARG DEPENDENCIES
ENV BROKER_URL="mqtt://haproxy:1883"
WORKDIR /services/dentistService
COPY . .
RUN npm install
CMD ["node", "dentist.js"]
EXPOSE 5000