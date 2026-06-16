import apiClient from './client'
import type { User } from '@/types'

export interface UpdateProfileRequest {
  nickname: string
  profileImageUrl: string | null
  introduction: string | null
}

export interface ChangePasswordRequest {
  currentPassword: string
  newPassword: string
}

export interface FollowRelation {
  followerId: string
  followeeId: string
  followedAt: string
}

export const userApi = {
  getMe: () =>
    apiClient.get<User>('/api/users/me'),

  getById: (userId: string) =>
    apiClient.get<User>(`/api/users/${userId}`),

  searchByNickname: (nickname: string) =>
    apiClient.get<User[]>('/api/users', { params: { nickname } }),

  updateProfile: (data: UpdateProfileRequest) =>
    apiClient.patch<User>('/api/users/me', data),

  changePassword: (data: ChangePasswordRequest) =>
    apiClient.patch('/api/users/me/password', data),

  deleteAccount: () =>
    apiClient.delete('/api/users/me'),

  follow: (followeeId: string) =>
    apiClient.post<FollowRelation>('/api/follows', { followeeId }),

  unfollow: (followeeId: string) =>
    apiClient.delete(`/api/follows/${followeeId}`),

  getFollowers: (userId: string) =>
    apiClient.get<FollowRelation[]>(`/api/follows/${userId}/followers`),

  getFollowings: (userId: string) =>
    apiClient.get<FollowRelation[]>(`/api/follows/${userId}/followings`),
}
