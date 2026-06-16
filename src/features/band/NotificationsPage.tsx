import { useEffect, useState } from 'react'
import { bandApi } from '@/api/band'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import type { BandMember } from '@/types'

export default function NotificationsPage() {
  const [invitations, setInvitations] = useState<BandMember[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    bandApi.getMyInvitations()
      .then(r => setInvitations(r.data))
      .finally(() => setLoading(false))
  }, [])

  const handleAccept = async (bandId: string) => {
    try {
      await bandApi.acceptInvitation(bandId)
      setInvitations(prev => prev.filter(inv => inv.bandId !== bandId))
    } catch {
      alert('수락에 실패했습니다.')
    }
  }

  const handleDecline = async (bandId: string) => {
    try {
      await bandApi.declineInvitation(bandId)
      setInvitations(prev => prev.filter(inv => inv.bandId !== bandId))
    } catch {
      alert('거절에 실패했습니다.')
    }
  }

  if (loading) return <p className="text-muted-foreground">불러오는 중...</p>

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">알림</h1>

      <section className="space-y-3">
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">밴드 초대</h2>

        {invitations.length === 0 ? (
          <p className="text-muted-foreground text-sm">받은 초대가 없습니다.</p>
        ) : (
          <div className="space-y-3">
            {invitations.map(inv => (
              <Card key={inv.bandId}>
                <CardContent className="flex items-center justify-between py-4">
                  <p className="text-sm font-medium">밴드 초대 요청</p>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => handleAccept(inv.bandId)}>수락</Button>
                    <Button size="sm" variant="outline" onClick={() => handleDecline(inv.bandId)}>
                      거절
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
