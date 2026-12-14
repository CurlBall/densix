import http from 'k6/http'
import { sleep } from 'k6'

// Some basics: https://grafana.com/docs/k6/latest/get-started/running-k6/ 
export const options = {
    thresholds: {
        http_req_duration: [    // HTTP Request duration tests:
            'p(95) < 500',      // Should apply to 95% of requests
            'avg < 350',        // Average duration
        ]
    },
    stages: [
        {
            target: 20,
            duration: '5s'
        },
        {
            target: 250,
            duration: '15s'
        },
        {
            target: 500,
            duration: '10s'
        },
        {
            // Maintain at peak
            target: 500,
            duration: '15s'
        },
        {
            target: 250,
            duration: '5s'
        }
    ]
}

export default async function() {
    // k6 run --env GATEWAY_HOST="http://<host>:<port>"
    const host = __ENV.gateway_host || "http://localhost:3000"
    
    // Simple scenario where the user performs heavy get operation, then waits 1 - 9 seconds
    await http.asyncRequest('GET', host + '/v1/patient/getAll')
    
    let waitTime = 1 + (9 * Math.random())
    sleep(waitTime)
    
    await http.asyncRequest('GET', host + '/v1/dentist/getAll')

    waitTime = 1 + (9 * Math.random())
    sleep(waitTime)
}