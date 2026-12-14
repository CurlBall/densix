require('dotenv').config({path: '../../.env'})
const mongoose = require("mongoose")
const host = process.env.BROKER_URL || "mqtt://localhost:1883" //use env if you want to connect to loacal broker
const loginURI = process.env.LOGIN_URI
const mqtt = require('mqtt')
const client = mqtt.connect(`${host}`);
const { mqttHandler } = require('@guscarljer/densix-dependencies')
const authorizationController = require('./authorizationController/authorizationController.js')
const topicRouter = authorizationController.topicRouter

client.on("connect", () => {
    client.subscribe("post/v1/authorization/#")
})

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

async function main() {
  try {
    await mongoose.connect(loginURI)
    console.log("LoginServices connected successfully to MongoDB Atlas")
  } catch (e) {
    console.error("Connection error:", e)
  }
}

main().catch(console.error)