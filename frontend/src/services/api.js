const API_URL = (
  import.meta.env.VITE_API_URL || ''
).replace(/\/+$/, '')

let authToken = null

const listeners = new Set()

export function setAuthToken(token) {
  const nextToken = token || null

  if (authToken === nextToken) return

  authToken = nextToken

  listeners.forEach((listener) => listener())
}

export function getAuthToken() {
  return authToken
}

export function subscribeAuthToken(listener) {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}

async function request(endpoint, options = {}) {
  if (!API_URL) {
    throw new Error('Backend API URL is not configured.')
  }

  if (!authToken) {
    throw new Error('Authentication required. Please sign in.')
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
      Authorization: authToken,
    },
  })

  const result = await response.json()

  if (response.status === 401) {
    throw new Error(
      'Your session is invalid or expired. Please sign in again.'
    )
  }

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || `Request failed: ${response.status}`
    )
  }

  return result.data
}

export const api = {
  registerFarm: (farm) =>
    request('/farms', {
      method: 'POST',
      body: JSON.stringify(farm),
    }),

  getFarm: (farmId) =>
    request(`/farms/${farmId}`),

  assessFarm: (farmId) =>
    request(`/farms/${farmId}/assess`, {
      method: 'POST',
    }),

  simulateFrost: (farmId, temperature) =>
    request(`/farms/${farmId}/simulate`, {
      method: 'POST',
      body: JSON.stringify({
        min_temp_c: Number(temperature),
      }),
    }),

  getAssessments: (farmId) =>
    request(`/farms/${farmId}/assessments`),
}