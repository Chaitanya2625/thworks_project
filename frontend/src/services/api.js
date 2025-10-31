// frontend/src/services/api.js

import axios from 'axios'

// ✅ Automatically switch base URL based on environment
const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'

// Local development backend
const LOCAL_API = 'http://localhost:3000'

// ✅ When you deploy your backend (e.g., on Render), replace below with its live URL
const PROD_API = 'https://your-backend-service.onrender.com'  // ← change this after backend deploy

// Use correct base depending on where app runs
export const API_BASE = isLocal ? LOCAL_API : PROD_API

// Axios instance
export const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json'
  }
})
