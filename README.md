# Densix

## Architecture

![Architecture Diagram](docs/diagrams/architecture-1.png)
We're using a combination of client-server and microservices. the client-Haproxy and The express-gateway acts as a gateway and single entry-point to the services, all of which communicate using MQTT. the gateway connects to the mqtt broker via another HAProxy that distributes the load of the incoming request to the brokers.The client and server on the other hand communicate via HTTP. In order to not overload the gateway the server only converts HTTP-requests to a custom topic and payload format and forwards them to the broker, and also deals with the. In order to receive the response, the component making the request subscribes to a dynamically generated response topic. The requests and responses are handled through the MQTTHandler module, which is used by all services communicating via MQTT. This means that the services themselves also can communicate and share data with eachother. The MQTTHandler, part of the `@guscarljer/densix-dependencies` package, is uploaded to the npm registry to ease modification and deployment of the package.

![Sequence diagram of a client request](docs/diagrams/communication-sequence-diagram.png)
The above diagram shows a high-level overview of how communication and sharing of data is done. The API gateway converts the URL of the HTTP request into a topic, and publishes it to the broker with the body, parameter and response topic as a payload. The targeted service receives the payload, parses it, and tries to fulfill the request. 

On success, it publishes the body, message and status code to the response topic received in the request, which eventually reaches the gateway, gets converted back into HTTP and then sent to the client. The addition of status codes should help us react to any potential failures, such as a resource not existing, or an error occuring. For a service-to-service request - where service B returns an error to service A - that information can tell us whether the request failed as a whole, or only partially.


![Deployment Diagram](docs/diagrams/deployment-diagram.png)
The above diagram shows the instances of nodes and devices the system is deployed on. 


### Load balancing
the system has two haproxy instances responsible for balancing the load across the system, one that takes the incoming requests from the client and dentist-client and distribute it to one of the express-gateway instances, and the second one distributes the express-gateway connections to the mosquitto brokers. the brokers are connected to a set of the systems microservices.

### Client-Server

We have several clients communicating with a loadbalancer and API-gateway, which acts as the single entrypoint into the system.

### Microservices

We have two sets of the systems 5 microservices all communicating with the gateway and eachother through a message-broker.

## Setting up and running locally

- Clone the repo (SSH:) `git clone git@git.chalmers.se:courses/dit355/2024/student_teams/dit356_2024_06/densix.git`
- make sure docker is installed https://docs.docker.com/get-started/get-docker/
- cd into the root of the project
- run buildDockerImages.sh
- in a bash terminal the command looks like this `bash buildDockerImages.sh`
- this will build the docker images needed to run the system
- to run the system on one host. use the command `docker compose -f docker-compose.system.yaml up` 
- the command should create the system and the web interface should be available on 'http://localhost:5173' for the patient. and 'http://localhost:5174' for the dentist-client. 
## Running the system across multiple hosts
- follow the previous setps to build the docker images needed for the system
- run `docker swarm init`
- this will make the machine/vm the manager node and generate a join token that the you need to input in the worker nodes
- in the worker node create the images aswell
- input the join token in the worker node
- run `docker stack deploy -c docker-compose.swarm.yaml densix`
- the stack should now be deployed across your nodes
- for more information about running a docker swarm visit https://docs.docker.com/engine/swarm/
## Runninng without docker
- if you want try out the system and test it out without the functionality of multiple instances of services.
- cd into the folders the packages for client, gateway, and each individual microservice in the services folder. <b>Copy & Paste into terminal to make life easier:</b> `cd ./express-gateway; npm install; cd ../client;npm install;cd ../dentist-client; npm install;cd ../services/bookingService; npm install;cd ../dentistService; npm install; cd ../notificationService; npm install; cd ../patientService; npm install;cd ../authorizationService;npm install; cd ../../;`
- You can then cd into `densix/express-gateway/` and run "npm run dev" to launch the API gateway.
- Do the same for each service in `densix/services/` to launch the microservices.
- For running the patient client, the same thing applies. cd into `densix/client` and run "npm run dev".
- For running the dentist client, cd into `densix/dentist-client` and run "npm run dev".
