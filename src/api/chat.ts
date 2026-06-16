import client from './client'

export interface ChatRoom {
  id: string
  participant1Id: string
  participant2Id: string
  createdAt: string
}

export interface ChatMessage {
  id: string
  chatRoomId: string
  senderId: string
  content: string
  sentAt: string
}

export const chatApi = {
  getMyChatRooms: () =>
    client.get<ChatRoom[]>('/api/chat-rooms').then(r => r.data),

  getMessages: (chatRoomId: string, size = 50) =>
    client
      .get<ChatMessage[]>('/api/chat-messages', { params: { chatRoomId, size } })
      .then(r => r.data),

  sendMessage: (chatRoomId: string, content: string) =>
    client
      .post<ChatMessage>('/api/chat-messages', { chatRoomId, content })
      .then(r => r.data),

  readMessage: (chatRoomId: string, lastReadMessageId: string) =>
    client.patch(`/api/chat-rooms/${chatRoomId}/read-status`, { lastReadMessageId }),

  getUnreadCount: () =>
    client.get<{ count: number }>('/api/chat-messages/unread-count').then(r => r.data),

  createOrGetRoom: (targetUserId: string) =>
    client.post<ChatRoom>('/api/chat-rooms', { targetUserId }).then(r => r.data),
}
