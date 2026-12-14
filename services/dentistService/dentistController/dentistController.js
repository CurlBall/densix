const Dentist = require('../dentistSchema/dentistModel.js')
const {topicRouter: router} = require('@guscarljer/densix-dependencies')

router.addRoute('post/v1/dentist/new', async(param, body) => {
    try{
        const dentist = await Dentist.create(body.dentist)
        return {
            status: 201,
            body: dentist.toJSON()
        }
    }catch(error){
        console.error(error)
        return {
            status: 500,
            message: 'Error creating dentist user account.'
        }
    }
})

router.addRoute('get/v1/dentist/getAll', async(param, body) => {
    try{
        const dentists = await Dentist.find()
        return {
            status: 200,
            body: dentists
        }
    }catch(error){
        console.error(error)
        return {
            status: 500,
            message: 'Failed getting dentists'
        }
    }
})

router.addRoute('get/v1/dentist/getone', async(param, body) => {
    const dentistId = param;
    try {
        const dentist = await Dentist.findById(dentistId)
        if(!dentist) {
            return {
                status: 404,
                message: 'No such dentist'
            }
        } else {
            return {
                status: 200,
                body: dentist
            }
        }
    } catch(error) {
        console.error(error)
        res.status(500).json({"message": "Server Error"})
    }
})

router.addRoute('remove/v1/dentist/deleteAll', async (param, body) => {
    try{
        const result = await Dentist.deleteMany({})
        return {
            status: 200,
            message: `${result.deletedCount} dentists deleted`
        }
    }catch(error){
        console.error(error)
        return {
            status: 500,
            message: 'Internal error'
        }
    }
})

router.addRoute('patch/v1/dentist/updateDentist', async (param, body) =>{
    try{
        const dentist = await Dentist.findOneAndUpdate(
            { _id: param }, body,   
            { new: true, runValidators: true }
        )
        if(!dentist) {
            return {
                status: 404,
                message: 'dentist not found'
            }
        }
        return {
            status: 200,
            body: dentist
        }
    } catch(error) {
        console.error(error)
        return {
            status: 500,
            message: "Server Error"
        }
    }
})

router.addRoute('get/v1/dentist/getLocation', async(param, body) => {
    try {
        const dentist = await Dentist.findById(param)
        if(!dentist) {
            return {
                status: 404,
                message: 'Dentist not found'
            }
        }

        const response = {
            status: 200,
            body: {
                latitude: dentist.location.coordinates[0],
                longitude: dentist.location.coordinates[1]
            }
        }
        return response
    }
    catch(e) {
        console.error(e)
        return {
            status: 500,
            message: 'Internal server error'
        }
    }
})

module.exports = {topicRouter: router};

