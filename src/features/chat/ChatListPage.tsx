import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { chatApi, type ChatRoom } from '@/api/chat'
import { userApi } from '@/api/user'
import { useAuth } from '@/hooks/useAuth'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

interface RoomWithNickname {
  room: ChatRoom
  otherNickname: string
}

export default function ChatListPage() {
  const navigate = useNavigate()
  const { userId } = useAuth()
  const [rooms, setRooms] = useState<RoomWithNickname[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    chatApi.getMyChatRooms()
      .then(async chatRooms => {
        const withNicknames = await Promise.all(
          chatRooms.map(async room => {
            const otherId = room.participant1Id === userId ? room.participant2Id : room.participant1Id
            try {
              const user = await userApi.getById(otherId).then(r => r.data)
              return { room, otherNickname: user.nickname }
            } catch {
              return { room, otherNickname: otherId }
            }
          })
        )
        setRooms(withNicknames)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [userId])

  if (loading) return <p className="text-muted-foreground">불러오는 중...</p>

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">채팅</h1>

      {rooms.length === 0 ? (
        <p className="text-muted-foreground text-sm">참여 중인 채팅방이 없습니다.</p>
      ) : (
        <div className="space-y-2">
          {rooms.map(({ room, otherNickname }) => (
            <Card
              key={room.id}
              className="cursor-pointer hover:bg-muted/50 transition-colors"
              onClick={() => navigate(`/chat/${room.id}`)}
            >
              <CardContent className="flex items-center gap-3 py-4">
                <Avatar className="w-9 h-9 shrink-0">
                  <AvatarFallback className="text-sm">{otherNickname[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium">{otherNickname}</p>
                  <p className="text-xs text-muted-foreground">{new Date(room.createdAt).toLocaleDateString('ko-KR')}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
