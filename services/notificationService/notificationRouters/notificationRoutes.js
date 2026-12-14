const { topicRouter: router } = require('@guscarljer/densix-dependencies')
const Notification = require('../notificationSchema/notifications.model.js')
const {mqttHandler} = require('@guscarljer/densix-dependencies')

router.addRoute('post/v1/notification/new', async(param, body) => {
    try{
        const notification = await Notification.create(body)
        return {
            status: 201,
            body: notification.toJSON()
        }

    }catch(error){
        console.error(error)
        return {
            status: 500,
            message: 'Notification creation failed'
        }
    }
})

router.addRoute('post/v1/notification/notifyPrefs', async(param, body) => {
    try {
        // Getting info needed for prefs
        //const dentistID = body.dentistID
        const startTime = body.startTime
        const endTime = body.endTime
        
        // Get users with matching prefs
        const response = await mqttHandler.get('v1/patient/getFromPrefs', {
            startTime: startTime,
            endTime: endTime
        })

        if(response.status != 200) {
            return {
                status: 200,
                message: 'No matching user prefs'
            }
        }
        
        // Get users from previous query where notifications has already been sent and are unread
        const alreadyReceived = []
        await Notification.find({
            recipient: {$in: response.body},
            type: "BookingAvailable", 
            viewed: false
        }).then(doc => {
            doc.forEach(notification => {
                console.log("USER ID BWAHAHA = " + notification.recipient)
                alreadyReceived.push(notification.recipient)
            })
        })

        // Remove users from notification list
        const notifiableUsers = response.body.filter(id => !alreadyReceived.includes(id))
    
        // Prepare the batch of notifications
        const newNotifications = []
        notifiableUsers.forEach((id) => {
            newNotifications.push({
                type: "BookingAvailable",
                content: "New booking(s) have become available!",
                recipient: id
            })
        })
    
        // Swoosh.... *pling*
        const createdNotifications = await Notification.create(newNotifications)
        console.log(createdNotifications);
        
        const message = createdNotifications.length != 0 ? 'Patients have been notified' : 'No patients to notify'
        return {
            status: 201,
            message: message
        }
    }
    catch(e) {
        console.log(e)
        return {
            status: 500,
            message: 'Create notifications error'
        }
    }
})

router.addRoute('get/v1/notification/unread', async(param, query) => {
    try {
        const userID = param
        const notifications = await Notification.find({
            recipient: userID,
            viewed: false
        })
        return {
            status: 200,
            body: notifications
        }
    }
    catch(e) {
        console.log(e)
        return {
            status: 500,
            message: "Server error while retrieving notifications"
        }
    }
})

router.addRoute('patch/v1/notification/markRead', async(param, body) => {
    try {
        const notificationID = param
        const readNotification = await Notification.findByIdAndUpdate(notificationID, {
            viewed: true
        }, {new: true})
        return {
            status: 200,
            body: readNotification
        }
    }
    catch(e) {
        console.error(e)
        return {
            status: 500,
            message: 'Server error when marking as read'
        }
    }
})

router.addRoute('get/v1/notification/getAll', async(param, body) => {
    try{
        const userID = param
        const notification = await Notification.find({
            recipient: userID
        }).sort('viewed')
        return {
            status: 200,
            body: notification
        }
    }catch(error){
        console.error(error)
        return {
            status: 500,
            message: 'Error when getting notifications'
        }
    }
})

router.addRoute('remove/v1/notification/deleteAll', async (param, body) => {
    try{
        const result = await Notification.deleteMany({})
        return {
            status: 200,
            message: `${result.deletedCount} notifications deleted`
        }
    }catch(error){
        console.error(error)
        return {
            status: 500,
            message: 'Deletion of all notifications failed'
        }
    }
})

router.addRoute('patch/v1/notification/update', async (param, body) =>{
    try{
        const notification = await Notification.findOneAndUpdate(
            { _id: param }, body,   
            { new: true, runValidators: true }
        )
        if(!notification) {
            return {
                status: 404,
                message: 'notification not found'
            }
        }
        
        return {
            status: 200,
            body: notification
        }
        }catch(error) {
            console.error(error)
            return {
                status: 500,
                message: "Server error"
            }
        }
})

module.exports = {topicRouter: router};

