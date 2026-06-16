import apiClient from './client'
import type { Band, BandMember, CreateBandRequest, Page } from '@/types'

export const bandApi = {
  create: (data: CreateBandRequest) =>
    apiClient.post<Band>('/api/bands', data),

  getAll: (page = 0, size = 20) =>
    apiClient.get<Page<Band>>('/api/bands', { params: { page, size } }),

  getById: (bandId: string) =>
    apiClient.get<Band>(`/api/bands/${bandId}`),

  getMembers: (bandId: string) =>
    apiClient.get<BandMember[]>(`/api/bands/${bandId}/members`),

  inviteMember: (bandId: string, inviteeId: string) =>
    apiClient.post<BandMember>(`/api/bands/${bandId}/members`, { inviteeId }),

  removeMember: (bandId: string, targetUserId: string) =>
    apiClient.delete(`/api/bands/${bandId}/members/${targetUserId}`),

  getMyBands: () =>
    apiClient.get<Band[]>('/api/bands', { params: { mine: true } }).then(r => r.data),

  getMyInvitations: () =>
    apiClient.get<BandMember[]>('/api/bands/invitations'),

  acceptInvitation: (bandId: string) =>
    apiClient.patch<BandMember>(`/api/bands/${bandId}/members/me`, { status: 'ACTIVE' }),

  declineInvitation: (bandId: string) =>
    apiClient.delete(`/api/bands/${bandId}/members/me`),
}
