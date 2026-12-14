#!/bin/bash

cd mosquitto_docker/mosquitto

docker build -t mosquitto .

cd ..

cd ..

cd services/bookingService/

docker build -t booking .

cd ..

cd dentistService/

docker build -t dentist .

cd ..

cd patientService/

docker build -t patient .

cd ..

cd notificationService/

docker build -t notification .

cd ..

cd authorizationService/

docker build -t authorization .

cd ..

cd ..

cd express-gateway/

docker build -t densix-gateway .

cd ..

cd client/

docker build -t client .

cd ..

cd dentist-client/

docker build -t dentist-client .


