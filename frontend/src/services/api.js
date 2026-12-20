const API_URL = (
  import.meta.env.VITE_API_URL || ''
).replace(/\/+$/, '')

async function request(endpoint, options = {}) {
  if (!API_URL) {
    throw new Error('Backend API URL is not configured.')
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  const result = await response.json()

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