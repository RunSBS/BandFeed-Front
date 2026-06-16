import apiClient from './client'
import type { Page, TimelinePost, Comment } from '@/types'

export const feedApi = {
  getFeed: (page = 0, size = 20) =>
    apiClient.get<Page<TimelinePost>>('/api/timeline-posts/feed', { params: { page, size } }),

  getPostsByBand: (bandId: string, page = 0, size = 20) =>
    apiClient.get<Page<TimelinePost>>('/api/timeline-posts', { params: { bandId, page, size } }).then(r => r.data),

  getPostById: (postId: string) =>
    apiClient.get<TimelinePost>(`/api/timeline-posts/${postId}`).then(r => r.data),

  createPost: (bandId: string, title: string, content: string) =>
    apiClient.post<TimelinePost>('/api/timeline-posts', { bandId, title, content }).then(r => r.data),

  updatePost: (postId: string, title: string, content: string) =>
    apiClient.patch<TimelinePost>(`/api/timeline-posts/${postId}`, { title, content }).then(r => r.data),

  deletePost: (postId: string) =>
    apiClient.delete(`/api/timeline-posts/${postId}`),

  getComments: (postId: string) =>
    apiClient.get<Comment[]>(`/api/timeline-posts/${postId}/comments`).then(r => r.data),

  createComment: (postId: string, content: string) =>
    apiClient.post<Comment>(`/api/timeline-posts/${postId}/comments`, { content }).then(r => r.data),

  deleteComment: (postId: string, commentId: string) =>
    apiClient.delete(`/api/timeline-posts/${postId}/comments/${commentId}`),
}
