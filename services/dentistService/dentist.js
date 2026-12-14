require('dotenv').config({path: '../../.env'})
const dentistURI = process.env.DENTIST_URI
const backupURI = process.env.BACKUP_DENTIST
const mongoose = require("mongoose")
const host = process.env.BROKER_URL || "mqtt://localhost:1883" 
const mqtt = require("mqtt");
const client = mqtt.connect(`${host}`);
const { mqttHandler } = require('@guscarljer/densix-dependencies')
const DentistController = require('./dentistController/dentistController.js')
const topicRouter = DentistController.topicRouter

let isConnectedToDB = false

client.on("connect", async() => {
  console.log("Server connected to broker")
  await activateEndpoints()
})

mongoose.connection.on('connected', async() => {
  console.log("Connected to DB")
  isConnectedToDB = true
  await activateEndpoints()
})

mongoose.connection.on('disconnected', async() => {
  console.warn("Disconnected from DB")
  isConnectedToDB = false
  await deactivateEndpoints()
})

// Ping periodically to actively check DB connection status.
// Without this, 'disconnected' event refuses to fire
setInterval(async() => {
  try{
    await mongoose.connection.db.command({ping:1})
  } catch(e) {
    console.log('DB ping fail')
  }
}, 5000)

client.on("message", async (topic, message) => {
  // Parse payload
  let payload;
  try {
    payload = JSON.parse(message.toString())
  }
  catch(e) {
    // Nothing to respond to since parsing failed...
    console.error(e)
    return
  }

  
  // topic name to function, maybe pass to some function-map thing
  const response = await topicRouter.urlToFunction(topic, payload.param, payload.body)
  console.log(response)

  const responseTopic = payload.responseTopic
  await mqttHandler.respond(responseTopic, response)
});

async function activateEndpoints() {
  if(client.connected && isConnectedToDB) {
    client.subscribe("get/v1/dentist/#")
    client.subscribe("post/v1/dentist/#")
    client.subscribe("put/v1/dentist/#")
    client.subscribe("patch/v1/dentist/#")
    client.subscribe("remove/v1/dentist/#")
    console.log('Endpoints activated')
  }
}

async function deactivateEndpoints() {
  if(client.connected) {
    client.unsubscribe("get/v1/dentist/#")
    client.unsubscribe("post/v1/dentist/#")
    client.unsubscribe("put/v1/dentist/#")
    client.unsubscribe("patch/v1/dentist/#")
    client.unsubscribe("remove/v1/dentist/#")
    console.log('Endpoints deactivated')
  }
}

async function main() {  
  try {
    await mongoose.connect(dentistURI)
    console.log("Connected successfully to MongoDB Atlas!")
  } catch (e) {
    console.error("Primary connection error:", e)
    try {
      await mongoose.connect(backupURI)
      console.log("Dentist Services connected successfully to Azure")
    } catch (e) {
      console.error("Secondary connection error:", e)
    }
  }
}

main().catch(console.error)
