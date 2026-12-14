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
const client = mqtt.connect(`${host}`, { reconnectPeriod: 0 })

const { topicRouter: router } = require('../dentistController/dentistController')
const Dentist = require('../dentistSchema/dentistModel')

describe('Testing dentist routes', () => {
    beforeAll(async () => {
        client.on("connect", () => {
            client.subscribe("get/v1/dentist/#")
            client.subscribe("post/v1/dentist/#")
            client.subscribe("put/v1/dentist/#")
            client.subscribe("patch/v1/dentist/#")
            client.subscribe("remove/v1/dentist/#")
        })

        await mongoose.connect(process.env.TEST_URI)
    })

    afterAll(async () => {
        client.end(true)
        await mongoose.disconnect()
    });
    
    it('POST /v1/dentist/new', async () => {
        const body = { 
            dentist: {
                fName: 'testDentist2',
                lName: 'misterTooth',
                email: 'mistertooth@gmail.com',
                clinic: 'totallyRealClinic',
                street: 'ClinicStreet',
                houseNumber: '99',
                postcode: '33334',
                city: 'ToothCity',
                location: {
                    coordinates: [19.33478, 17.14278]
                },
                password: 'tisNotTheSeason',
            }
        }
        const response = await router.urlToFunction('post/v1/dentist/new', {}, body)
        
        expect(response.status).toBe(201)
        expect(response.body.email).toBe(body.dentist.email)
        expect(response.body.clinic).toBe(body.dentist.clinic)
        expect(response.body.location.coordinates[0]).toBe(19.33478)
        expect(response.body.location.coordinates[1]).toBe(17.14278)

        const dentistExists = await Dentist.findOne({ email: body.dentist.email })
        expect(dentistExists).not.toBeNull()
    })

    it('POST /v1/dentist/new', async () => {
        const body = { 
            dentist: {
                fName: 'testDentist',
                lName: 'misterTooth',
                email: 'mistertooth@email.com',
                clinic: 'totalRealClinic',
                street: 'ClinicStreet',
                houseNumber: '99',
                postcode: '44444',
                city: 'ToothyCity',
                location: {
                    coordinates: [19.33478, 17.14278]
                },
                password: 'tisNotTheSeason',
            }
        }
        const response = await router.urlToFunction('post/v1/dentist/new', {}, body)
        
        expect(response.status).toBe(201)
        expect(response.body.email).toBe(body.dentist.email)
        expect(response.body.clinic).toBe(body.dentist.clinic)
        expect(response.body.location.coordinates[0]).toBe(19.33478)
        expect(response.body.location.coordinates[1]).toBe(17.14278)

        const dentistExists = await Dentist.findOne({ email: body.dentist.email })
        expect(dentistExists).not.toBeNull()
    })

    it('GET /v1/dentist/getAll', async () => {
        const response = await router.urlToFunction('get/v1/dentist/getAll', {})
        expect(response.status).toBe(200)
        expect(response.body[0].email).not.toBe('testUser.mcGee@email.com')
        expect(response.body[0].email).toBe('mistertooth@gmail.com')
        expect(response.body[0].fName).toBe('testDentist2')
        expect(response.body).toHaveLength(2)
    })

    it('GET /v1/dentist/getone', async () => {
        dentistID = await Dentist.findOne({ email: 'mistertooth@gmail.com' })
        const param = dentistID._id

        const response = await router.urlToFunction('get/v1/dentist/getone', param)
        expect(response.body.city).toBe('ToothCity')
        expect(response.body.postcode).toBe('33334')
        expect(response.body.fName).not.toBe('testDentist')
    })

    it('PATCH /v1/dentist/updateDentist', async () => {
        const body = {
            city: 'smileCity',
            postcode: '79877',
            email: 'Smily.mcsmileface@email.com'
        }
        dentistID = await Dentist.findOne({ email: 'mistertooth@email.com' })
        const param = dentistID._id
        
        const response = await router.urlToFunction('patch/v1/dentist/updateDentist', param, body)
        expect(response.status).toBe(200)
        expect(response.body.email).toBe('Smily.mcsmileface@email.com')
        expect(response.body.houseNumber).toBe('99')
        expect(response.body.city).toBe('smileCity')
        expect(response.body.postcode).toBe('79877')
    })

    it('GET /v1/dentist/getAll', async () => {
        const response = await router.urlToFunction('get/v1/dentist/getAll', {})
        expect(response.status).toBe(200)
        expect(response.body[0].email).not.toBe('testUser.mcGee@email.com')
        expect(response.body[1].email).toBe('Smily.mcsmileface@email.com')
        expect(response.body[1].fName).toBe('testDentist')
        expect(response.body[1].city).toBe('smileCity')
        expect(response.body).toHaveLength(2)
    })

    it('GET /v1/dentist/getLocation', async() => {
        dentistID = await Dentist.findOne({ email: 'Smily.mcsmileface@email.com' })
        const param = dentistID._id
        const response = await router.urlToFunction('get/v1/dentist/getLocation', param)

        expect(response.status).toBe(200)
        expect(response.body.latitude).toBe(19.33478)
        expect(response.body.longitude).toBe(17.14278)
    })
 
    it('DELETE /v1/dentist/deleteAll', async () => {
        const response = await router.urlToFunction('remove/v1/dentist/deleteAll', {})

        expect(response.status).toBe(200)
        expect(response.message).toBe('2 dentists deleted')
    }) 
})