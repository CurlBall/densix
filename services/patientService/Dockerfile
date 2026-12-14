FROM node:20
ARG DEPENDENCIES
ENV BROKER_URL="mqtt://haproxy:1883"
WORKDIR /services/patientService
COPY . .
RUN npm install
CMD ["node", "patients.js"]
EXPOSE 6000