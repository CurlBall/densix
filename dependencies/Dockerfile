FROM node:20
WORKDIR /services/dependencies
COPY . .
RUN npm install
CMD ["node", "./booking.js"]
EXPOSE 4000