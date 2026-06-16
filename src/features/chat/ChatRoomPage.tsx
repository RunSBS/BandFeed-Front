import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { chatApi, type ChatMessage } from '@/api/chat'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export default function ChatRoomPage() {
  const { roomId } = useParams<{ roomId: string }>()
  const { userId } = useAuth()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!roomId) return
    chatApi.getMessages(roomId)
      .then(msgs => {
        const ordered = [...msgs].reverse()
        setMessages(ordered)
        const last = ordered[ordered.length - 1]
        if (last?.id) {
          chatApi.readMessage(roomId, last.id).catch(() => {})
        }
      })
      .finally(() => setLoading(false))
  }, [roomId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async () => {
    if (!roomId || !input.trim() || sending) return
    setSending(true)
    try {
      const msg = await chatApi.sendMessage(roomId, input.trim())
      setMessages(prev => [...prev, msg])
      if (msg.id) {
        chatApi.readMessage(roomId, msg.id).catch(() => {})
      }
      setInput('')
    } catch {
      alert('메시지 전송에 실패했습니다.')
    } finally {
      setSending(false)
    }
  }

  if (loading) return <p className="text-muted-foreground">불러오는 중...</p>

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem-2rem)]">
      <div className="flex-1 overflow-y-auto space-y-3 pb-4">
        {messages.length === 0 && (
          <p className="text-muted-foreground text-sm text-center py-8">첫 메시지를 보내보세요.</p>
        )}
        {messages.map(msg => {
          const isMe = msg.senderId === userId
          return (
            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[70%] rounded-2xl px-4 py-2 text-sm ${
                  isMe ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground'
                }`}
              >
                {msg.content}
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      <div className="flex gap-2 pt-2 border-t">
        <Input
          placeholder="메시지를 입력하세요"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) handleSend() }}
          disabled={sending}
        />
        <Button onClick={handleSend} disabled={sending}>전송</Button>
      </div>
    </div>
  )
}
