const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api'

export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

class ApiClient {
  private baseURL: string
  private token: string | null = null

  constructor(baseURL: string = API_BASE_URL) {
    this.baseURL = baseURL
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('satta_auth_token')
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string> | undefined),
    }

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Request failed')
      }

      return data
    } catch (error) {
      console.error('API request failed:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Request failed'
      }
    }
  }

  // Results API
  async getResults() {
    return this.request('/results')
  }

  async createResult(data: {
    game: string
    todayResult: string
    time: string
    date: string
  }) {
    return this.request('/results', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateResult(id: string, data: {
    game: string
    todayResult: string
    time: string
    date: string
  }) {
    return this.request(`/results/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  async deleteResult(id: string) {
    return this.request(`/results/${id}`, {
      method: 'DELETE',
    })
  }

  // Social Links API
  async getSocialLinks() {
    return this.request('/social')
  }

  async createSocialLink(data: {
    platform: string
    name: string
    link: string
    description: string
    isActive: boolean
  }) {
    return this.request('/social', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateSocialLink(id: string, data: {
    platform: string
    name: string
    link: string
    description: string
    isActive: boolean
  }) {
    return this.request(`/social/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  async deleteSocialLink(id: string) {
    return this.request(`/social/${id}`, {
      method: 'DELETE',
    })
  }

  async toggleSocialLinkStatus(id: string) {
    return this.request(`/social/${id}`, {
      method: 'PATCH',
    })
  }

  // Schedules API
  async getSchedules() {
    return this.request('/schedules')
  }

  async createSchedule(data: {
    game: string
    time: string
    isActive: boolean
  }) {
    return this.request('/schedules', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  async updateSchedule(id: string, data: {
    game: string
    time: string
    isActive: boolean
  }) {
    return this.request(`/schedules/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  async deleteSchedule(id: string) {
    return this.request(`/schedules/${id}`, {
      method: 'DELETE',
    })
  }

  // Settings API
  async getSettings() {
    return this.request('/settings')
  }

  async updateSettings(data: {
    siteName: string
    siteDescription: string
    contactEmail: string
    contactPhone?: string
    maintenanceMode?: boolean
    allowRegistration?: boolean
    maxResultsPerPage?: number
    timezone?: string
    currency?: string
  }) {
    return this.request('/settings', {
      method: 'PUT',
      body: JSON.stringify(data),
    })
  }

  // Auth API
  async login(username: string, password: string) {
    const response = await this.request<{ token?: string; user?: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    })

    if (response.success && response.data?.token) {
      this.token = response.data.token
      if (typeof window !== 'undefined') {
        localStorage.setItem('satta_auth_token', response.data.token)
      }
    }

    return response
  }

  logout() {
    this.token = null
    if (typeof window !== 'undefined') {
      localStorage.removeItem('satta_auth_token')
    }
  }

  setToken(token: string) {
    this.token = token
    if (typeof window !== 'undefined') {
      localStorage.setItem('satta_auth_token', token)
    }
  }

  // Home Page API
  async getHomeData() {
    return this.request('/home')
  }

  // Year Charts API
  async getYearCharts() {
    return this.request('/yearcharts')
  }

  async createYearChart(data: {
    game: string
    year: string
    chartData?: string[][]
  }) {
    return this.request('/yearcharts', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }
}

export const apiClient = new ApiClient()
export default apiClient
