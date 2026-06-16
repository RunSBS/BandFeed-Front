import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { chatApi, type ChatRoom } from '@/api/chat'
import { useAuth } from '@/hooks/useAuth'
import { Card, CardContent } from '@/components/ui/card'

export default function ChatListPage() {
  const navigate = useNavigate()
  const { userId } = useAuth()
  const [rooms, setRooms] = useState<ChatRoom[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    chatApi.getMyChatRooms()
      .then(setRooms)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="text-muted-foreground">불러오는 중...</p>

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">채팅</h1>

      {rooms.length === 0 ? (
        <p className="text-muted-foreground text-sm">참여 중인 채팅방이 없습니다.</p>
      ) : (
        <div className="space-y-2">
          {rooms.map(room => {
            const otherId = room.participant1Id === userId ? room.participant2Id : room.participant1Id
            return (
              <Card
                key={room.id}
                className="cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={() => navigate(`/chat/${room.id}`)}
              >
                <CardContent className="py-4">
                  <p className="text-sm font-medium">대화 상대: {otherId}</p>
                  <p className="text-xs text-muted-foreground">{new Date(room.createdAt).toLocaleDateString()}</p>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
