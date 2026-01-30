/**
 * API client for Onsite backend. Base URL is proxied in dev (Vite) or from env.
 */
const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })
  if (!res.ok) {
    const err = new Error(res.statusText)
    err.status = res.status
    try {
      err.body = await res.json()
    } catch {
      err.body = await res.text()
    }
    throw err
  }
  const contentType = res.headers.get('content-type')
  if (contentType && contentType.includes('application/json')) {
    return res.json()
  }
  return res.text()
}

export const api = {
  problems: {
    list: (params = {}) => {
      const q = new URLSearchParams(params).toString()
      return request(`/api/problems${q ? `?${q}` : ''}`)
    },
    get: (id) => request(`/api/problems/${id}`),
  },
  interviews: {
    startSession: (problemId, timeLimitMinutes = null) =>
      request('/api/interviews/sessions', {
        method: 'POST',
        body: JSON.stringify({
          problem_id: problemId,
          time_limit_minutes: timeLimitMinutes,
        }),
      }),
    getSession: (sessionId) =>
      request(`/api/interviews/sessions/${sessionId}`),
    getOrCreateAttempt: (sessionId) =>
      request(`/api/interviews/sessions/${sessionId}/attempt`),
    updateAttempt: (sessionId, data) =>
      request(`/api/interviews/sessions/${sessionId}/attempt`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),
  },
}
