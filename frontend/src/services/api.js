// frontend/src/services/api.js

import axios from 'axios'

// ✅ Base URL of your backend server
// During local development:
export const API_BASE = 'http://localhost:3000'

// ✅ For production (when deployed), uncomment the line below and replace with your deployed backend URL:
// export const API_BASE = 'https://your-backend-url.onrender.com'

export const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json'
  }
})
