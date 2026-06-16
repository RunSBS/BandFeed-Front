import apiClient from './client'
import type { LoginRequest, LoginResponse, SignupRequest, User } from '@/types'

export const authApi = {
  login: (data: LoginRequest) =>
    apiClient.post<LoginResponse>('/api/users/login', data),

  signup: (data: SignupRequest) =>
    apiClient.post<User>('/api/users/signup', data),
}
