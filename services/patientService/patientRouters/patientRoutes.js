const {topicRouter: router } = require('@guscarljer/densix-dependencies');
const Patient = require('../patientSchema/patients.model.js');
const { error } = require('console');

router.addRoute('post/v1/patient/new', async(param, body) => {
    try{
        const patient = await Patient.create(body.patient)
        return {
            status: 201,
            body: patient.toJSON()
        }

    }catch(error){
        console.error(error)
        return {
            status: 500,
            message: 'Error creating patient'
        }
    }
})

router.addRoute('get/v1/patient/getAll', async(param, body) => {
    try{
        const patient = await Patient.find()
        return {
            status: 200,
            body: patient
        }
    }catch(error){
        console.error(error)
        return {
            status: 500,
            message: 'Error retrieving patients'
        }
    }
})

router.addRoute('get/v1/patient/getpatient', async(param, body) => {
    try{
        console.log(`So here is the patient?${param}`)
        const patient = await Patient.findById(param);
        console.log(`the one patient you are looking for is ${patient}`)
        return {
            status: 200,
            body: patient
        }
    }catch(error){
        console.error(error)
        return {
            status: 500,
            message: 'Error retrieving specific patient'
        }
    }
})

router.addRoute('get/v1/patient/login', async(param, body) => {
    try{
        const patient = await Patient.findOne({
            email: body.username,
            password: body.password,
        })
        if(patient==null){
            return{
                message: 'Invalid User',
                status: 404
            }
        }
        return {
            status: 200,
            body: {
                userID: patient._id,
            }
        }
    }catch(error) {
        return {
            status: 500,
            message: 'Server-side error when logging in'
        }
    }
})

router.addRoute('remove/v1/patient/deleteAll', async (param, body) => {
    try{
        const result = await Patient.deleteMany({})
        return {
            status: 200,
            message: `${result.deletedCount} patients deleted`
        }
        
    }catch(error){
        console.error(error)
        return {
            status: 500,
            message: 'Error deleting all patients'
        }
    }
})

router.addRoute('patch/v1/patient/update', async (param, body) =>{
    try{
        const patient = await Patient.findOneAndUpdate(
            { _id: param }, body,   
            { new: true, runValidators: true }
        )
        if(!patient) {
            return {
                status: 404,
                message: 'patient not found'
            }
        }
        return {
            status: 200,
            body: patient.toJSON()
        }
        }catch(error) {
            console.error(error)
            return {
                status: 500,
                message: "Server Error"
            }
        }
})

router.addRoute('put/v1/patient/editPrefs', async(param, body) => {
    try {
        const patientID = param
        const startTime = new Date(body.startTime)
        const endTime = new Date(body.endTime)
        
        if(await Patient.exists({_id: patientID})) {
            const patient = await Patient.findByIdAndUpdate(patientID, {
                preferences: {
                    startTime: startTime,
                    endTime: endTime
                }
            }, {new: true})
            return {
                status: 200,
                body: patient.preferences
            }
        }
        else {
            return {
                status: 404,
                message: "Patient not found"
            }
        }
    }
    catch(e) {
        console.error(e)
        return {
            status: 500,
            message: 'Server error when editing preferences'
        }
    }
})

router.addRoute('get/v1/patient/getFromPrefs', async(param, query) => {
    try {
        // start/end time includes date & time.
        const startTime = new Date(query.startTime)
        const endTime = new Date(query.endTime)
    
        const patientIds = []
        await Patient.find({
            "preferences.startTime": {$lte: startTime},
            "preferences.endTime": {$gte: endTime}
        }).then(patients => {
            // Send only the ids, probably
            console.log(patients)
            patients.forEach(patient => {
                patientIds.push(patient._id)
            })
        })

        return {
            status: 200,
            body: patientIds
        }
    }
    catch(error) {
        return {
            status: 500,
            message: 'Error when retrieving users from preferences'
        }
    }
})

module.exports = {topicRouter: router};
