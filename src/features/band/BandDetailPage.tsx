import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { bandApi } from '@/api/band'
import { feedApi } from '@/api/feed'
import { userApi } from '@/api/user'
import BandCalendar from './BandCalendar'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import type { Band, BandMember, User, TimelinePost } from '@/types'

interface MemberWithNickname extends BandMember {
  nickname: string
}

type Tab = 'posts' | 'members'

export default function BandDetailPage() {
  const { bandId } = useParams<{ bandId: string }>()
  const { userId } = useAuth()

  const [band, setBand] = useState<Band | null>(null)
  const [members, setMembers] = useState<MemberWithNickname[]>([])
  const [posts, setPosts] = useState<TimelinePost[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<Tab>('posts')

  const [inviteOpen, setInviteOpen] = useState(false)
  const [searchNickname, setSearchNickname] = useState('')
  const [searchResults, setSearchResults] = useState<User[]>([])
  const [searching, setSearching] = useState(false)
  const [inviteError, setInviteError] = useState('')

  const isLeader = band?.leaderId === userId

  useEffect(() => {
    if (!bandId) return
    Promise.all([bandApi.getById(bandId), bandApi.getMembers(bandId), feedApi.getPostsByBand(bandId)])
      .then(async ([bandRes, memberRes, postsRes]) => {
        setBand(bandRes.data)
        setPosts(postsRes.content)
        const membersWithNickname = await Promise.all(
          memberRes.data.map(async (member) => {
            try {
              const userRes = await userApi.getById(member.userId)
              return { ...member, nickname: userRes.data.nickname }
            } catch {
              return { ...member, nickname: member.userId }
            }
          })
        )
        setMembers(membersWithNickname)
      })
      .finally(() => setLoading(false))
  }, [bandId])

  const handleSearch = async () => {
    if (!searchNickname.trim()) return
    setSearching(true)
    try {
      const res = await userApi.searchByNickname(searchNickname)
      const memberIds = new Set(members.map(m => m.userId))
      setSearchResults(res.data.filter(u => !memberIds.has(u.id)))
    } finally {
      setSearching(false)
    }
  }

  const handleInvite = async (inviteeId: string) => {
    if (!bandId) return
    setInviteError('')
    try {
      await bandApi.inviteMember(bandId, inviteeId)
      setSearchResults(prev => prev.filter(u => u.id !== inviteeId))
    } catch {
      setInviteError('초대에 실패했습니다.')
    }
  }

  const handleRemove = async (targetUserId: string) => {
    if (!bandId) return
    try {
      await bandApi.removeMember(bandId, targetUserId)
      setMembers(prev => prev.filter(m => m.userId !== targetUserId))
    } catch {
      alert('멤버 제거에 실패했습니다.')
    }
  }

  if (loading) return <p className="text-muted-foreground">불러오는 중...</p>
  if (!band) return <p className="text-muted-foreground">밴드를 찾을 수 없습니다.</p>

  return (
    <div className="space-y-6">
      {/* 밴드 정보 */}
      <div>
        <h1 className="text-2xl font-bold">{band.name}</h1>
        {band.description && (
          <p className="text-muted-foreground mt-1">{band.description}</p>
        )}
      </div>

      {/* 탭 */}
      <div className="flex border-b">
        <button
          onClick={() => setTab('posts')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
            tab === 'posts'
              ? 'border-primary text-foreground'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          게시글
        </button>
        <button
          onClick={() => setTab('members')}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
            tab === 'members'
              ? 'border-primary text-foreground'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          멤버 {members.length > 0 && `(${members.length})`}
        </button>
      </div>

      {/* 게시글 탭 */}
      {tab === 'posts' && (
        <BandCalendar bandId={bandId!} posts={posts} />
      )}

      {/* 멤버 탭 */}
      {tab === 'members' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">{members.length}명</span>
            {isLeader && (
              <Dialog open={inviteOpen} onOpenChange={o => {
                setInviteOpen(o)
                setSearchResults([])
                setSearchNickname('')
                setInviteError('')
              }}>
                <DialogTrigger className="inline-flex h-7 items-center justify-center rounded-[min(var(--radius-md),12px)] border border-border bg-background px-2.5 text-[0.8rem] font-medium hover:bg-muted transition-colors">
                  멤버 초대
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>멤버 초대</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-3 pt-2">
                    <div className="flex gap-2">
                      <Input
                        placeholder="닉네임으로 검색"
                        value={searchNickname}
                        onChange={e => setSearchNickname(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleSearch()}
                      />
                      <Button onClick={handleSearch} disabled={searching} variant="outline">
                        검색
                      </Button>
                    </div>
                    {inviteError && <p className="text-sm text-destructive">{inviteError}</p>}
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {searchResults.length === 0 && searchNickname && !searching && (
                        <p className="text-sm text-muted-foreground text-center py-4">검색 결과가 없습니다.</p>
                      )}
                      {searchResults.map(user => (
                        <div key={user.id} className="flex items-center justify-between p-2 rounded-md border">
                          <div className="flex items-center gap-2">
                            <Avatar className="w-7 h-7">
                              <AvatarFallback className="text-xs">{user.nickname[0]}</AvatarFallback>
                            </Avatar>
                            <span className="text-sm">{user.nickname}</span>
                          </div>
                          <Button size="sm" onClick={() => handleInvite(user.id)}>초대</Button>
                        </div>
                      ))}
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            )}
          </div>

          <Card>
            <CardContent className="p-0">
              {members.map((member, idx) => (
                <div key={member.userId}>
                  <div className="flex items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar className="w-8 h-8">
                        <AvatarFallback className="text-xs">{member.nickname[0]}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium">{member.nickname}</p>
                        <p className="text-xs text-muted-foreground">
                          {member.role === 'LEADER' ? '밴드장' : '멤버'}
                        </p>
                      </div>
                    </div>
                    {isLeader && member.userId !== userId && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleRemove(member.userId)}
                      >
                        내보내기
                      </Button>
                    )}
                  </div>
                  {idx < members.length - 1 && <Separator />}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
