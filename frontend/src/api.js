const API_BASE = 'http://localhost:4000'

const getToken = () => localStorage.getItem('token')

const authHeaders = () => {
  const token = getToken()
  const headers = {'Content-Type': 'application/json'}
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }
  return headers
}

const handleResponse = async response => {
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    const message = data && data.message ? data.message : 'Request failed'
    throw new Error(message)
  }
  return data
}

export const api = {
  login: async (email, password) => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({email, password})
    })
    return handleResponse(res)
  },
  registerOrg: async (organisationName, email, password) => {
    const res = await fetch(`${API_BASE}/auth/register-org`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({organisationName, email, password})
    })
    return handleResponse(res)
  },
  getEmployees: async () => {
    const res = await fetch(`${API_BASE}/employees`, {
      headers: authHeaders()
    })
    return handleResponse(res)
  },
  createEmployee: async body => {
    const res = await fetch(`${API_BASE}/employees`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(body)
    })
    return handleResponse(res)
  },
  updateEmployee: async (id, body) => {
    const res = await fetch(`${API_BASE}/employees/${id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(body)
    })
    return handleResponse(res)
  },
  deleteEmployee: async id => {
    const res = await fetch(`${API_BASE}/employees/${id}`, {
      method: 'DELETE',
      headers: authHeaders()
    })
    return handleResponse(res)
  },
  updateEmployeeTeams: async (id, teamIds) => {
    const res = await fetch(`${API_BASE}/employees/${id}/teams`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify({teamIds})
    })
    return handleResponse(res)
  },
  getTeams: async () => {
    const res = await fetch(`${API_BASE}/teams`, {
      headers: authHeaders()
    })
    return handleResponse(res)
  },
  getTeamsWithMembers: async () => {
    const res = await fetch(`${API_BASE}/teams/with-members`, {
      headers: authHeaders()
    })
    return handleResponse(res)
  },
  createTeam: async body => {
    const res = await fetch(`${API_BASE}/teams`, {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(body)
    })
    return handleResponse(res)
  },
  updateTeam: async (id, body) => {
    const res = await fetch(`${API_BASE}/teams/${id}`, {
      method: 'PUT',
      headers: authHeaders(),
      body: JSON.stringify(body)
    })
    return handleResponse(res)
  },
  deleteTeam: async id => {
    const res = await fetch(`${API_BASE}/teams/${id}`, {
      method: 'DELETE',
      headers: authHeaders()
    })
    return handleResponse(res)
  },
  getLogs: async () => {
    const res = await fetch(`${API_BASE}/logs`, {
      headers: authHeaders()
    })
    return handleResponse(res)
  }
}
