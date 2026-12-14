const {mqttHandler, topicRouter} = require('./index')
const mqtt = require('mqtt')
const mqttClient = mqtt.connect('mqtt://localhost:1883')

// =========================== ROUTES =========================== //

topicRouter.addRoute('get/v1/tests/test', async(param, body) => {
    //console.log('Inside test, hi!')
    return {status: 200, message: 'test success lmao'}
})

topicRouter.addRoute('get/v1/tests/getWithQuery', async(param, query) => {
    console.log(query)
    const testResource = "My name is jeff, and because of this, life is good."
    let lowIndex = query.lowIndex || 0
    let highIndex = query.highIndex || testResource.length - 1

    if(lowIndex < 0 || highIndex >= testResource.length) {
        return {
            status: 401,
            message: 'Out of bounds!'
        }
    }
    if(lowIndex > highIndex) {
        const temp = lowIndex
        lowIndex = highIndex
        highIndex = temp
    }

    const result = testResource.substring(lowIndex, highIndex)
    return {
        status: 200,
        body: {result: result}
    }
})

// =========================== CLIENT/HANDLER SETUP =========================== //

mqttClient.on('message', async(topic, payload) => {
    payload = JSON.parse(payload.toString())
    console.log(`CLIENT.ON PAYLOAD:\n${payload.toString()}`)
    const response = await topicRouter.urlToFunction(topic, payload.param, payload.body)
    //console.log('Pre-send response: ')
    //console.log(response)
    //console.log(payload.responseTopic)
    mqttHandler.respond(payload.responseTopic, response)
})

mqttClient.on('connect', async() => {
    mqttClient.subscribe('get/v1/tests/#')
    testsMain()
})

// =========================== TESTS =========================== //

const tests = [
    async function regularGet() {
        const result = await mqttHandler.get('v1/tests/test')
        return result
    },
    
    async function queryGet() {
        const query = {
            lowIndex: 0,
            highIndex: 10
        }
        const result = await mqttHandler.get('v1/tests/getWithQuery', query)
        return result
    },

    async function moreQueryGet() {
        const testRuns = 10
        const results = []
        for(let i = 0; i < testRuns; i++) {
            const query = {
                lowIndex: 60 * Math.random(),
                highIndex: 60 * Math.random()
            }
            const result = await mqttHandler.get('v1/tests/getWithQuery', query)
            results.push(result)
        }

        return results
    },

    async function httpQueryGet() {
        path = '/v1/tests/getWithQuery/query?lowIndex=10&highIndex=20'
        const result = await mqttHandler.get(path)
        return result
    }
]

async function testsMain() {
    mqttClient.setMaxListeners(100)
    let testIndex = 0
    for(let i = 0; i < tests.length; i++) {
        try {
            const result = await tests[i]()
            console.log(result)
        }
        catch(e) {
            console.error(`#${testIndex}: TEST SUPER-FAIL`)
        }
        finally {
            testIndex++
        }
    }
}
