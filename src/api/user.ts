import apiClient from './client'
import type { User } from '@/types'

export const userApi = {
  getMe: () =>
    apiClient.get<User>('/api/users/me'),

  getById: (userId: string) =>
    apiClient.get<User>(`/api/users/${userId}`),

  searchByNickname: (nickname: string) =>
    apiClient.get<User[]>('/api/users/search', { params: { nickname } }),
}
