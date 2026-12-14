const { topicRouter: router } = require('@guscarljer/densix-dependencies')
const { mqttHandler } = require('@guscarljer/densix-dependencies')
require('dotenv').config({ path: '.env' });

const key = process.env.SECRET_KEY
router.addRoute('post/v1/authorization/verify', async(param, body) => {
    try{ 
        const response = await mqttHandler.get('v1/patient/login', body)

        if(response.status == 404){
            throw new error('Invalid Credentials')
        }
        return {
            status: response.status,
            body: {
                username: body.username,
                userID: response.body.userID
            }
        }
    }catch (error){
        return {
            status: 404,
            error: error
        }
    }
})

module.exports = { topicRouter: router }
