jest.mock("mqtt", () => ({
    connect: jest.fn().mockReturnValue({
    on: jest.fn(),
    subscribe: jest.fn(),
    end: jest.fn(),
    publish: jest.fn(),
    connected: true
    }),
}))

require('dotenv').config({path: '../../.env'})
const mongoose = require('mongoose')
const mqtt = require("mqtt")
const host = process.env.BROKER_URL || "mqtt://localhost:1883"
const client = mqtt.connect(`${host}`)

const { topicRouter: router } = require('../patientRouters/patientRoutes')
const Patient = require('../patientSchema/patients.model')

describe('Testing patient routes', () => {
    beforeAll(async () => {
        client.on("connect", () => {
            client.subscribe("get/v1/patient/#")
            client.subscribe("post/v1/patient/#")
            client.subscribe("put/v1/patient/#")
            client.subscribe("patch/v1/patient/#")
            client.subscribe("remove/v1/patient/#")
          })

        await mongoose.connect(process.env.TEST_URI)
    })
    afterAll(async () => {
        client.end(true)
        await mongoose.disconnect()
    });

    it('POST /v1/patient/new', async () => {
        const body = { 
            patient: {
                fName: 'testUser',
                lName: 'mcGee',
                ssn: '000000',
                address: 'fakeAdress 11',
                zipCode: '12345',
                city: 'FakeCity',
                phone: '01234567890',
                email: 'testUser.mcGee@email.com',
                password: 'tisTheSeason',
                preferences: {
                    startTime: "2025-01-09T10:20:30.000Z",
                    endTime: "2025-02-09T10:20:30.000Z"
                }
            }
        }
        const response = await router.urlToFunction('post/v1/patient/new', {}, body)
        
        expect(response.status).toBe(201)
        expect(response.body.email).toBe(body.patient.email)
        expect(response.body.ssn).toBe(body.patient.ssn)

        const patientExists = await Patient.findOne({ email: body.patient.email })
        expect(patientExists).not.toBeNull()
    })

    it('GET /v1/patient/login', async () => {
        const body = {
            username: 'testUser.mcGee@email.com',
            password: 'tisTheSeason'
        }
        const response = await router.urlToFunction('get/v1/patient/login', {}, body)
        console.log(response)
        expect(response.status).toBe(200)
        expect(response.body.user_ID).not.toBeNull()
    })

    it('GET /v1/patient/getAll', async () => {
        const response = await router.urlToFunction('get/v1/patient/getAll', {})

        expect(response.status).toBe(200)
        expect(response.body[0].email).toBe('testUser.mcGee@email.com')
        expect(response.body[0].ssn).toBe('000000')
        expect(response.body).toHaveLength(1)
    })

    it('PATCH /v1/patient/update', async () => {
        const body = {
            city: 'notFakeCity',
            zipCode: '98765'
        }
        patientID = await Patient.findOne({ email: 'testUser.mcGee@email.com' })
        const param = patientID._id
        
        const response = await router.urlToFunction('patch/v1/patient/update', param, body)
        expect(response.status).toBe(200)
        expect(response.body.email).toBe('testUser.mcGee@email.com')
        expect(response.body.ssn).toBe('000000')
        expect(response.body.city).toBe('notFakeCity')
        expect(response.body.zipCode).toBe('98765')
    })

    it('GET UPDATED /v1/patient/getAll', async () => {
        const response = await router.urlToFunction('get/v1/patient/getAll', {})

        expect(response.status).toBe(200)
        expect(response.body[0].email).toBe('testUser.mcGee@email.com')
        expect(response.body[0].ssn).toBe('000000')
        expect(response.body).toHaveLength(1)
        expect(response.body[0].city).toBe('notFakeCity')
        expect(response.body[0].zipCode).toBe('98765')
    })

    it('PUT /v1/patient/editPrefs', async () => {
        const body = {
            startTime: "2025-01-09T10:20:30.000Z",
            endTime: "2025-02-09T10:20:30.000Z"
        }
        patientID = await Patient.findOne({ email: 'testUser.mcGee@email.com' })
        const param = patientID._id
        
        const response = await router.urlToFunction('put/v1/patient/editPrefs', param, body)
        console.log(response)
        expect(response.status).toBe(200)
        expect(response.body.endTime.toISOString()).toBe('2025-02-09T10:20:30.000Z')
        expect(response.body.startTime.toISOString()).toBe('2025-01-09T10:20:30.000Z')
    })

    it('GET /v1/patient/getFromPrefs', async () => {
        const query = {
            startTime: "2025-03-09T10:20:30.000Z",
            endTime: "2025-04-09T10:20:30.000Z"
        }
        const response = await router.urlToFunction('get/v1/patient/getFromPrefs', {}, query)

        expect(response.status).toBe(200)
        expect(response.body).toHaveLength(0)
    })

    it('GET /v1/patient/getFromPrefs', async () => {
        const query = {
            startTime: "2025-01-09T10:20:30.000Z",
            endTime: "2025-01-09T10:50:30.000Z"
        }
        const response = await router.urlToFunction('get/v1/patient/getFromPrefs', {}, query)

        expect(response.status).toBe(200)
        expect(response.body).toHaveLength(1)
    })
 
    it('DELETE /v1/patient/deleteAll', async () => {
        const response = await router.urlToFunction('remove/v1/patient/deleteAll', {})

        expect(response.status).toBe(200)
        expect(response.message).toBe('1 patients deleted')
    }) 
})