import axios from 'axios'

export const Api = axios.create({
  baseURL: import.meta.env.VITE_API_ENDPOINT || 'http://localhost:3000/',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
})
