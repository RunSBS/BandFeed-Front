import { useEffect, useState } from 'react'
import { bandApi } from '@/api/band'
import { chatApi } from '@/api/chat'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import type { BandMember, Band } from '@/types'

interface InvitationWithBand {
  invitation: BandMember
  band: Band | null
}

export default function NotificationsPage() {
  const navigate = useNavigate()
  const [invitations, setInvitations] = useState<InvitationWithBand[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      bandApi.getMyInvitations().then(r => r.data),
      chatApi.getUnreadCount().catch(() => ({ count: 0 })),
    ]).then(async ([invs, unread]) => {
      setUnreadCount(unread.count)
      const withBands = await Promise.all(
        invs.map(async inv => {
          try {
            const band = await bandApi.getById(inv.bandId).then(r => r.data)
            return { invitation: inv, band }
          } catch {
            return { invitation: inv, band: null }
          }
        })
      )
      setInvitations(withBands)
    }).finally(() => setLoading(false))
  }, [])

  const handleAccept = async (bandId: string) => {
    try {
      await bandApi.acceptInvitation(bandId)
      setInvitations(prev => prev.filter(i => i.invitation.bandId !== bandId))
    } catch {
      alert('수락에 실패했습니다.')
    }
  }

  const handleDecline = async (bandId: string) => {
    try {
      await bandApi.declineInvitation(bandId)
      setInvitations(prev => prev.filter(i => i.invitation.bandId !== bandId))
    } catch {
      alert('거절에 실패했습니다.')
    }
  }

  if (loading) return <p className="text-muted-foreground">불러오는 중...</p>

  const hasNotifications = invitations.length > 0 || unreadCount > 0

  return (
    <div className="space-y-3">
      <h1 className="text-xl font-semibold">알림</h1>

      {!hasNotifications && (
        <p className="text-muted-foreground text-sm py-4">새로운 알림이 없습니다.</p>
      )}

      {unreadCount > 0 && (
        <Card
          className="cursor-pointer hover:bg-muted/50 transition-colors"
          onClick={() => navigate('/chat')}
        >
          <CardContent className="flex items-center justify-between py-4">
            <div>
              <p className="text-sm font-medium">읽지 않은 채팅 메시지</p>
              <p className="text-xs text-muted-foreground">{unreadCount}개의 새 메시지</p>
            </div>
            <span className="bg-destructive text-destructive-foreground text-xs font-bold rounded-full min-w-[22px] h-[22px] flex items-center justify-center px-1.5">
              {unreadCount}
            </span>
          </CardContent>
        </Card>
      )}

      {invitations.map(({ invitation, band }) => (
        <Card key={invitation.bandId}>
          <CardContent className="flex items-center justify-between py-4">
            <div>
              <p className="text-sm font-medium">밴드 초대</p>
              {band && <p className="text-xs text-muted-foreground">{band.name}</p>}
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => handleAccept(invitation.bandId)}>수락</Button>
              <Button size="sm" variant="outline" onClick={() => handleDecline(invitation.bandId)}>
                거절
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
