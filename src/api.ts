import axios from "axios"

const API_BASE_URL = "http://localhost:3000"

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
})

// Properties API
export const propertiesApi = {
  getAll: () => api.get("/records"),
  create: (data: any) => api.post("/records", data),
  update: (id: number, data: any) => api.put(`/records/${id}`, data),
  delete: (id: number) => api.delete(`/records/${id}`),
}

// Agents API
export const agentsApi = {
  getAll: () => api.get("/agents"),
  create: (data: any) => api.post("/agents", data),
  update: (id: number, data: any) => api.put(`/agents/${id}`, data),
  delete: (id: number) => api.delete(`/agents/${id}`),
}

// Notes/Memos API
export const notesApi = {
  getAll: () => api.get("/memos"),
  create: (data: any) => api.post("/memos", data),
  update: (id: number, data: any) => api.put(`/memos/${id}`, data),
  delete: (id: number) => api.delete(`/memos/${id}`),
}

// Reminders API
export const remindersApi = {
  getAll: () => api.get("/reminders"),
  create: (data: any) => api.post("/reminders", data),
  update: (id: number, data: any) => api.put(`/reminders/${id}`, data),
  delete: (id: number) => api.delete(`/reminders/${id}`),
}

export default api
