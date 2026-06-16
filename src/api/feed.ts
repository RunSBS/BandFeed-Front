import apiClient from './client'
import type { Page, TimelinePost } from '@/types'

export const feedApi = {
  getFeed: (page = 0, size = 20) =>
    apiClient.get<Page<TimelinePost>>('/api/timeline-posts/feed', { params: { page, size } }),
}
