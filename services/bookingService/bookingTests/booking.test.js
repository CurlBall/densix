require('dotenv').config({path: '../../.env'})
const mongoose = require('mongoose')
const mqtt = require("mqtt")
const host =  process.env.BROKER_URL || "mqtt://localhost:1883"
const client = mqtt.connect(`${host}`, { reconnectPeriod: 0 })

const { topicRouter: router } = require('../bookingController/bookingController')
const Booking = require('../bookingSchema/bookingModel')

describe('Testing booking routes', () => {
    beforeAll(async () => {
        client.on("connect", () => {
            client.subscribe("get/v1/booking/#")
            client.subscribe("post/v1/booking/#")
            client.subscribe("put/v1/booking/#")
            client.subscribe("patch/v1/booking/#")
            client.subscribe("remove/v1/booking/#")
          })

        await mongoose.connect(process.env.TEST_URI)
    })
     afterAll(async () => {
        client.end(true)
        await mongoose.disconnect()
    });

    it('POST /v1/booking/new', async () => {
        const body = { 
            dentistId: '677d0c05727d3f029168d999',
            startTime: new Date('2024-01-09T10:20:30.000Z'),
            numOfSlots: 1,
            isBooked: false 
        }
        const response = await router.urlToFunction('post/v1/booking/new', '', body)
        
        expect(response.status).toBe(201)
        expect(response.body[0].dentistId).toBe(body.dentistId)
        expect(response.body[0].startTime).toBe(body.startTime)

        const bookingExists = await Booking.findOne({ dentistId: '677d0c05727d3f029168d999' })
        expect(bookingExists).not.toBeNull()
    })

    it('POST /v1/booking/new', async () => {
        const body = { 
            dentistId: '677d0c05727d3f029168d895',
            startTime: new Date('2025-06-09T10:20:30.000Z'),
            numOfSlots: 1,
            isBooked: false 
        }
        const response = await router.urlToFunction('post/v1/booking/new', {}, body)
        
        expect(response.status).toBe(201)
        expect(response.body[0].dentistId).toBe(body.dentistId)
        expect(response.body[0].startTime).toBe(body.startTime)

        const bookingExists = await Booking.findOne({ dentistId: '677d0c05727d3f029168d895' })
        expect(bookingExists).not.toBeNull()
    })

    it('POST /v1/booking/new', async () => {
        const body = { 
            dentistId: '677d0c05727d3f029168d894',
            startTime: new Date('2024-01-09T10:20:30.000Z'),
            numOfSlots: 1,
            isBooked: false 
        }
        const response = await router.urlToFunction('post/v1/booking/new', {}, body)
        
        expect(response.status).toBe(201)
        expect(response.body[0].dentistId).toBe(body.dentistId)
        expect(response.body[0].startTime).toBe(body.startTime)

        const bookingExists = await Booking.findOne({ dentistId: '677d0c05727d3f029168d894' })
        expect(bookingExists).not.toBeNull()
    })

    it('GET /v1/booking/allBookings', async () => {
        const response = await router.urlToFunction('get/v1/booking/allBookings', {})
        expect(response.status).toBe(200)
        expect(response.body[0].dentistId).toBe('677d0c05727d3f029168d999')
        expect(response.body[0].startTime.toISOString()).toBe('2024-01-09T10:20:30.000Z')
        expect(response.body).toHaveLength(3)
    })

    it('GET /v1/booking/oneBooking', async () => {
        const bookingID = await Booking.findOne({ dentistId: '677d0c05727d3f029168d999' })
        const param = bookingID._id

        const response = await router.urlToFunction('get/v1/booking/oneBooking', param)
        expect(response.body.dentistId).toBe('677d0c05727d3f029168d999')
        expect(response.body.endTime.toISOString()).toBe('2024-01-09T10:20:30.000Z')
        expect(response.body.startTime.toISOString()).toBe('2024-01-09T10:20:30.000Z')
    })

    it('DELETE v1/booking/removebooking', async () => {
        const bookingID = await Booking.findOne({ dentistId: '677d0c05727d3f029168d999' })

        const param = bookingID
        const response = await router.urlToFunction('remove/v1/booking/removebooking', param)
        expect(response.status).toBe(200)
        expect(response.message).toBe('booking deleted successfully!')
    })

    it('GET /v1/booking/bookedtimeslots', async() => {
        const param = '677d0c05727d3f029168d895'
        const response = await router.urlToFunction('get/v1/booking/bookedtimeslots', param)

        expect(response.status).toBe(200)
        expect(response.body).not.toBeNull()
        expect(response.body).toHaveLength(0)
    })

    it('GET /v1/booking/availableslots', async() => {
        const param = '677d0c05727d3f029168d895'
        const response = await router.urlToFunction('get/v1/booking/availableslots', param)

        expect(response.status).toBe(200)
        expect(response.body).not.toBeNull()
        expect(response.body).toHaveLength(1)
    })

    it('GET /v1/booking/bookinghistory', async() => {
        const param = '677d0c05727d3f029168d895'
        const response = await router.urlToFunction('get/v1/booking/bookinghistory', param)

        expect(response.status).toBe(200)
        expect(response.body).not.toBeNull()
        expect(response.body).toHaveLength(0)
    })

    it('GET /v1/booking/rangebooking', async() => {
        const param = '677d0c05727d3f029168d895'
        const body = {
            startTime: new Date('2024-12-09T10:20:30.000Z'),
            endTime: new Date('2025-10-09T10:20:30.000Z')
        }
        const response = await router.urlToFunction('get/v1/booking/rangebooking', param, body)
        expect(response.status).toBe(200)
        expect(response.body).not.toBeNull()
        expect(response.body).toHaveLength(1)
    })
    
    it('DELETE /v1/booking/deleteAll', async () => {
        const response = await router.urlToFunction('remove/v1/booking/allBookings', {})

        expect(response.status).toBe(200)
        expect(response.message).toBe('2 bookings deleted')
    }) 
}) 