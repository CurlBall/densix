import Cookies from 'js-cookie'

import { Api } from '../Api'

const loginService = () => {
    return {
        loginFunction: async (username, password) => {
            try {
                const response = await Api.post('/v1/authorization/verify', {
                    username: username,
                    password: password
                })
                console.log(response)
                return {
                    userID: response.data.data.userID,
                    status: response.status
                }
            } catch(response) {
                return {
                    status: response.status,
                    error: 'Invalid Credentials'
                }
            }
        }
    }
}

export default loginService()