// Library imports
const express = require('express')
const morgan = require('morgan')
const cors = require('cors')
const cookieParser = require('cookie-parser')
const { mqttHandler } = require('@guscarljer/densix-dependencies')

// Variables
const port = process.env.PORT || 3000

const app = express()
app.use(cookieParser())
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(morgan('dev'))  // Log HTTP requests
app.use(cors({
    origin: ['http://localhost:5173', 'http://localhost:4173', 'http://localhost:5174', 'http://192.168.0.44:5173' ],
}))

// Middleware
console.log("executing middleware")
app.use('/*', async function(req, res, next) {
    try {
        // Verify JWT
        if(req.cookies.jwtToken) {
            const userID = await mqttHandler.post('v1/authorization/verify/', {jwtToken: req.cookies.jwtToken})
            if(userID) {
                // Non-null objectID = authorized
                req.userID = userID
            }
        }
        next()
    } 
    catch(e) {
        console.log(e)
        return res.status(500).json({message: 'Server error while authorizing'})
    }
})

app.get('/*', async function(req, res) {
    const url = req.url
    const response = await mqttHandler.get(url, null)

    return res.status(response.status).json({data: response.body, message: response.message})
})

app.post('/*', async function(req, res) {
    const url = req.url
    const body = req.body
    const response = await mqttHandler.post(url, body)

    return res.status(response.status).json({data: response.body, message: response.message})
})

app.put('/*', async function(req, res) {
    const url = req.url
    const body = req.body
    const response = await mqttHandler.put(url, body)

    return res.status(response.status).json({data: response.body, message: response.message})
})

app.patch('/*', async function(req, res) {
    const url = req.url
    const body = req.body
    const response = await mqttHandler.patch(url, body)

    return res.status(response.status).json({data: response.body, message: response.message})
})

app.delete('/*', async function(req, res) {
    const url = req.url
    const response = await mqttHandler.remove(url)

    return res.status(response.status).json({data: response.body, message: response.message})
})

// This should execute last
app.listen(port, () => {
    const environment = app.get('env')
    console.log(`Server listening on port ${port}. Environment: ${environment}`)
})

module.exports = app