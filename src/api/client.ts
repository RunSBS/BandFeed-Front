import axios from 'axios'

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000',
  timeout: 10000,
})

// 요청마다 localStorage의 토큰을 Authorization 헤더에 자동 추가
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// CommonResponse<T> 자동 언래핑: response.data.data → response.data
apiClient.interceptors.response.use((response) => {
  if (
    response.data &&
    typeof response.data === 'object' &&
    'status' in response.data &&
    'data' in response.data
  ) {
    response.data = response.data.data
  }
  return response
})

// 401 응답 시 로그인 페이지로 이동
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default apiClient
