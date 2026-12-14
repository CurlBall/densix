# Content
- [MQTTHandler](#mqtthandler)
    - [Functions](#functions)
- [TopicRouter](#topicrouter)
    - [Functions](#functions-1)


# MQTTHandler
A handler that reimplements parts of the HTTP protocol into MQTT. Designed for ease of use.

<u>NOTE:</u> While `GET`, `PUT`, `PATCH`, etc are directly translatable to their mqttHandler counterparts, `DELETE` had to be renamed to `REMOVE` and is therefore called with `mqttHandler.remove(path, token?)`

<u>NOTE:</u> This module's only concern is with communication between services. It does not provide a way to parse a request-path to a function. In other words, translating a topic name to a service function is not this module's concern.

### Current Problems

- Close to no error-handling for mqttHandler. Needs to be wayyyy more robust
- request() setTimeout always times out and publishes to the broker
- Currently does not support multiple parameters

## Path formatting

With HTTP requests to the loadbalancer, it is required for the URL to have a specific format.</br>
Format with parameter: `<api-version>/<service>/<service-function>/<parameter>`</br>
Format without parameter: `<api-version>/<service>/<service-function>`

An example HTTP request to the loadbalancer to a fictional endpoint with fictional functionality:</br>
`GET localHost:3000/v1/user/getUser/88886ab623 HTTP/1.1`

And a request to an endpoint which doesn't take a parameter:</br>
`GET localHost:3000/v1/user/getAllUsers HTTP/1.1`</br>

### Error handling

If the path does not follow this format, an error will most likely be thrown and crash the application if not caught. Path errors should be something that is detected in development and likely won't make it to production. Therefore, using try-catch blocks when using the mqttHandler isn't strictly necessary, but is recommended.

## Functions

### <u>mqttHandler.get(path, token?)</u>

<u>Description:</u>
Called to make a standardized GET request via a broker to a service specified in path.

<u>Params:</u><br/>
`path` = A strictly formated path to the appropriate service. Format: `<api-version>/<service>/<service-function>` optionally followed by `/<parameter>`, usually in the form of an ObjectID.

`token` = Optional JWT token

<u>Returns:</u></br>
A JSON response, containing `status`, `message` and `body`

<u>Example:</u></br>
```
const mqttHandler = require(...)

const response = await mqttHandler.get('v1/patients/getPatient/89asg68s6gs')

// HTTP status code
console.log("Status code: " + response.status) 

// Optional message sent if request failed
console.log("Message: " + response.message) 

// Format of body is determined by the implementing service
console.log("Patient Email: " + response.body.email) 
```
<hr>

### <u>mqttHandler.respond(responseTopic, responsePayload)</u>

<u>Description:</u>
Sends a response on a topic specified by a requester.

<u>Params:</u><br/>
`responseTopic` = The topic to publish to. The response topic can be found in the body of the request (`requestPayload.body.responseTopic`).

`responsePayload` = The response payload in JSON format.

<u>Returns:</u></br>
`nothing`

<u>Example</u></br>
```
// All-round message catcher, subscribed to 'get/v1/myService/#', 'post/v1/myService/#', etc...
client.on('message', (topic, payload)) {
    const jsonPayload = JSON.parse(payload)
    const responseTopic = jsonPayload.responseTopic
    const param = jsonPayload.param
    
    // 
    const response = router.handleGetRequest(topic, param)

    // Respond to request
    await mqttHandler.respond(responseTopic, response)
}
```
<hr>

# TopicRouter
Used kinda like an express router.

## Functions

### <u>topicRouter.addRoute(url, callback)</u>

<u>Description:</u>
Add a route and callback to the router.

<u>Params:</u><br/>
`url` = The url of the endpoint, see more about path formatting [here](#path-formatting)

`callback` = An asynchronous endpoint function that takes a `string` param and `JSON` body, and returns JSON in the form of:
```
body {
    status: Number,
    body: {},
    message: 'Something went wrong!'    // Only with 4XX and 5XX status codes
}
```

<u>Returns:</u></br>
`var` = Description

<u>Example</u></br>
```
const variable = 'code'
```
<hr>