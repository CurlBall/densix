require('dotenv').config()
const mqtt = require("mqtt");
let brokerClient = process.env.BROKER_URL || "mqtt://localhost:1883"
let requestQos = process.env.REQUEST_QOS || 2
let responseQos = process.env.RESPONSE_QOS || 1
const mqttClient = mqtt.connect(brokerClient, [{
    reconnectPeriod: 5000,
    clean: true,           // Don't receive payloads if offline
}]);

mqttClient.on('connect', () => {
    console.log('CONNECTED TO BROKER')
    console.log('Request QoS: ' + requestQos)
    console.log('Response QoS: ' + responseQos)
     
})

mqttClient.on('disconnect', () => {
    console.log('DISCONNECTED FROM BROKER')
})

mqttClient.on('reconnect', () => {
    console.log('RECONNECTING TO ' + mqttClient.options.hostname + ':' + mqttClient.options.port)
})

// CONFIG
const RESPONSE_TIMEOUT_MS = 5000

async function setRequestQos(qos) {
    if(qos >= 0 && qos <= 2) {
        requestQos = qos
    }
    else {
        console.warn(qos + ' is an invalid QoS value')
    }
}

async function setResponseQos(qos) {
    if(qos >= 0 && qos <= 2) {
        responseQos = qos
    }
    else {
        console.warn(qos + ' is an invalid QoS value')
    }
}

// LOGIC

/**
 * All-rounder request maker and listener. Used internally to send and receieve data.
 * @throws Error if the URL doesn't follow the format specified in the api-docs.
 * @param {String} topic The topic that the request will be published on
 * @param {String} param Optional (single) parameter that will be used by the responder
 * @param {JSON} body Semantically, an HTTP request body, OR a GET query
 * @returns {Promise<JSON>} The request response
 */
async function request(topic, param, body = null) {
    // Generate a request ID (Should be as unique as possible)
    const requestID = Math.trunc(Math.random() * Number.MAX_SAFE_INTEGER)
    
    // Convert request topic to response topic
    let responseTopic;
    try {
        responseTopic = await buildResponseTopic(topic, requestID)
    }
    catch(e) {
        console.log(e)
        throw new Error('Could not build response topic.')
    }
    
    const payload = JSON.stringify({
        "responseTopic": responseTopic,
        "param": param,
        "body": body
    })

    console.log(`${requestID} - TOPIC: ${topic}`)
    console.log(`${requestID} - PARAM: ${param}`)
    console.log(`${requestID} - BODY: ${body}`)
    console.log(`${requestID} - PAYLOAD:\n${payload}`)

    
    // Send request and await response
    let response;
    try {
        response = await new Promise(async(resolve) => {
            try {
                mqttClient.subscribe(responseTopic)
                await mqttClient.publishAsync(topic, payload, [{qos: requestQos}])
                console.log(`${requestID} - AWAITING RESPONSE`)
            }
            catch(e) {
                console.log(e)
                resolve()
            }
    
            // Respond to message received event
            mqttClient.on('message', async(topic, message) => {
                // Early return
                if(topic !== responseTopic) {
                    return
                }

                console.log(`${requestID} - RESPONSE RECEIVED`)
                let jsonResponse;
                try {
                    // Unsubscribe, don't wait for promise, we just want the response.
                    mqttClient.unsubscribeAsync(responseTopic).catch(e => {
                        console.error(`Unsubsscribing from ${responseTopic} failed:\n${e}`)
                    })  

                    // Parse and resolve
                    const strPayload = message.toString()
                    jsonResponse = JSON.parse(strPayload)
                } catch (e) {
                    console.error('Not proper JSON:\n' + message.toString())
                    jsonResponse = {status:500, message:'Service response was not proper JSON'}
                }
                finally {
                    // Cancel timeout, else it will always fire
                    clearTimeout(timeout)
                    resolve(jsonResponse)
                }
            })

            // Timeout if no response
            const timeout = setTimeout(async() => {
                console.log(`${responseTopic} - RESPONSE TIMED OUT`)
                mqttClient.unsubscribeAsync(responseTopic)
                resolve({status: 504, message: "Service response timed out", body: {}})
            }, RESPONSE_TIMEOUT_MS) // <-- So much code it might be difficult to spot this
        })
    }
    catch(e) {
        console.error(e)
        response = {status:500,message:'Internal error'}
    }
    
    console.log(`${requestID} - RESPONSE:\n${JSON.stringify(response)}`)

    return response
}

async function buildTopic(httpMethod, url) {
    const urlParts = url.split('/')
    if(urlParts.length < 3) {
        throw new Error(`buildTopic failed for ${url}, misformated URL.`)
    }

    const apiVer = urlParts[0]
    const service = urlParts[1]
    const serviceFunc = urlParts[2]
    return `${httpMethod}/${apiVer}/${service}/${serviceFunc}`
}

async function buildResponseTopic(topic, requestID) {
    try {
        const slashIndex = topic.indexOf('/')
        return `response${topic.substring(slashIndex)}/${requestID}`
    }
    catch(e) {
        console.log(e)
        throw new Error(`Could not build response-topic for ${topic}`)
    }
}

async function extractParam(url) {
    try {
        let numOfUrlParts = url.split('/').length
        if(numOfUrlParts < 4) {
            return ''
        }

        const separator = url.lastIndexOf('/')
        return url.substring(separator + 1)
    }
    catch(e) {
        console.log(e)
        throw new Error(`Could not extraxt param from ${url}`)
    }
}

async function standardizePath(path) {
    let newPath = path

    try {
        // Remove final slash, if present
        const lastCharIndex = newPath.length - 1
        const lastChar = newPath.charAt(lastCharIndex)
        if(lastChar === '/') {
            newPath = newPath.substring(0, lastCharIndex - 1)
        }
    
        // Remove first slash, if present
        const firstChar = newPath.charAt(0)
        if(firstChar === '/') {
            newPath = newPath.substring(1)
        }
        return newPath
    }
    catch(e) {
        console.log(e)
        throw new Error(`Could not standardise path: ${path}`)
    }

}

/**
 * 
 * @param {String} url 
 */
async function parseQuery(url) {
    const index = url.indexOf('?')
    if(index === -1) {
        return false
    }

    try {
        // Get the query bit
        const queries = url.substring(index + 1).split('&')

        let queryObject = {}
        queries.forEach(query => {
            const [key, value] = query.split('=')
            queryObject[key] = value
        });

        return queryObject
    }
    catch(e) {
        console.error(e)
        throw new Error('Query parsing failed')
    }
}

async function removeQueryFromPath(path) {
    const queryIndex = path.lastIndexOf('/')
    return path.substring(0, queryIndex)
}

async function getWithQuery(path, query) {
    let param;
    let topic;
    try{
        path = await standardizePath(path)
        let httpQuery = await parseQuery(path)
        if(httpQuery) {
            // Since the URL contains query params, it follows that
            // the query param is empty, and can be assigned to freely,
            // since it's an HTTP request
            query = httpQuery
            path = await removeQueryFromPath(path)
        }
        param = await extractParam(path)
        topic = await buildTopic('get', path)
    }
    catch(e) {
        console.log(e)
        throw new Error('Incorrect path format')
    }
    
    // Query is internally just body
    return await request(topic, param, query)
}

// ========== EXPORT FUNCTIONS ==========

/**
 * Make a GET request to another service
 * @param {String} path Path to resource, format version/service/function[/optionalParam]
 * @param {JSON} query Optional query
 * @returns {Promise<JSON>}
 */
async function get(path, query = null) {
    return await getWithQuery(path, query)
}

/**
 * Make a POST request to another service
 * @param {String} path Path to resource, format version/service/function[/optionalParam]
 * @param {JSON} body 
 * @returns {Promise<JSON>}
 */
async function post(path, body) {
    let param;
    let topic;
    try{
        path = await standardizePath(path)
        param = await extractParam(path)
        topic = await buildTopic('post', path)
    }
    catch(e) {
        console.log(e)
        throw new Error('Incorrect path format')
    }
    
    return await request(topic, param, body)
}

/**
 * Make a PUT request to another service
 * @param {String} path Path to resource, format version/service/function[/optionalParam]
 * @param {JSON} body 
 * @returns {Promise<JSON>}
 */
async function put(path, body) {
    let param;
    let topic;
    try{
        path = await standardizePath(path)
        param = await extractParam(path)
        topic = await buildTopic('put', path)
    }
    catch(e) {
        console.log(e)
        throw new Error('Incorrect path format')
    }
    
    return await request(topic, param, body)
}

/**
 * Make a PATCH request to another service
 * @param {String} path Path to resource, format version/service/function[/optionalParam]
 * @param {JSON} body 
 * @returns {Promise<JSON>}
 */
async function patch(path, body) {
    let param;
    let topic;
    try{
        path = await standardizePath(path)
        param = await extractParam(path)
        topic = await buildTopic('patch', path)
    }
    catch(e) {
        console.log(e)
        throw new Error('Incorrect path format')
    }
    
    return await request(topic, param, body)
}

/**
 * Make a REMOVE request to another service. Notice how this isn't DELETE? It's a keyword reserved by JS.
 * @param {String} path Path to resource, format version/service/function[/optionalParam]
 * @returns {Promise<JSON>}
 */
async function remove(path) {
    let param;
    let topic;
    try{
        path = await standardizePath(path)
        param = await extractParam(path)
        topic = await buildTopic('remove', path)
    }
    catch(e) {
        console.log(e)
        throw new Error('Incorrect path format')
    }
    
    return await request(topic, param)
}


/**
 * Make a GET request to another service
 * @param {String} responseTopic The topic to respond to
 * @param {JSON} responsePayload JSON payload
 */
async function respond(responseTopic, responsePayload) {
    // QoS 2 is (most likely) redundant as requester unsubscribes when response is received
    let payload;
    try {
        payload = JSON.stringify(responsePayload)
    }
    catch(e) {
        console.log(e)
        throw new Error('Error stringifying payload. Is it a valid JSON object?')
    }

    await mqttClient.publishAsync(responseTopic, payload, [{qos: responseQos}])
}

module.exports = {get, post, put, patch, remove, respond, setRequestQos, setResponseQos}

/*
Two ways of sharing dependencies. (https://stackoverflow.com/a/41360832)
Either by installing own modules from npm.
Or cloning from repo.
Format in package.json of each module:
"moduleName": "git+ssh:/git@..." (yeah, requires maybe https or ssh)
"moduleName": "npmModuleName"
NOTE: For cloning from repo, it isn't able to actually target a specific folder,
it instead clones the whole repo. A possible but kinda weird solution would be
to have the dependencies in it's own repository. Npm appears to maaayyybe be
the least convoluted solution.
CREATING PRIVATE NPM PACKAGES: https://docs.npmjs.com/creating-and-publishing-private-packages
UPDATING PACKAGES, I THINK: https://docs.npmjs.com/updating-your-published-package-version-number
*/