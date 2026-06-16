import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { userApi, type FollowRelation } from '@/api/user'
import { chatApi } from '@/api/chat'
import { useAuth } from '@/hooks/useAuth'
import type { User } from '@/types'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

export default function UserProfilePage() {
  const { userId } = useParams<{ userId: string }>()
  const navigate = useNavigate()
  const { userId: myId } = useAuth()

  const [user, setUser] = useState<User | null>(null)
  const [followers, setFollowers] = useState<FollowRelation[]>([])
  const [followings, setFollowings] = useState<FollowRelation[]>([])
  const [isFollowing, setIsFollowing] = useState(false)
  const [followLoading, setFollowLoading] = useState(false)
  const [listModal, setListModal] = useState<'followers' | 'followings' | null>(null)
  const [modalUsers, setModalUsers] = useState<User[]>([])
  const [loadingModal, setLoadingModal] = useState(false)

  const isMe = myId === userId

  useEffect(() => {
    if (!userId) return
    userApi.getById(userId).then(r => setUser(r.data)).catch(() => {})
    userApi.getFollowers(userId).then(r => {
      setFollowers(r.data)
      if (myId) setIsFollowing(r.data.some(f => f.followerId === myId))
    }).catch(() => {})
    userApi.getFollowings(userId).then(r => setFollowings(r.data)).catch(() => {})
  }, [userId, myId])

  const handleFollow = async () => {
    if (!userId || followLoading) return
    setFollowLoading(true)
    try {
      if (isFollowing) {
        await userApi.unfollow(userId)
        setFollowers(prev => prev.filter(f => f.followerId !== myId))
        setIsFollowing(false)
      } else {
        const res = await userApi.follow(userId)
        setFollowers(prev => [...prev, res.data])
        setIsFollowing(true)
      }
    } finally {
      setFollowLoading(false)
    }
  }

  const handleChat = async () => {
    if (!userId) return
    try {
      const room = await chatApi.createOrGetRoom(userId)
      navigate(`/chat/${room.id}`)
    } catch {
      // 이미 방이 있으면 목록에서 찾아 이동
      navigate('/chat')
    }
  }

  const openModal = async (type: 'followers' | 'followings') => {
    setListModal(type)
    setLoadingModal(true)
    setModalUsers([])
    try {
      const relations = type === 'followers' ? followers : followings
      const ids = relations.map(r => (type === 'followers' ? r.followerId : r.followeeId))
      const users = await Promise.all(ids.map(id => userApi.getById(id).then(r => r.data)))
      setModalUsers(users)
    } finally {
      setLoadingModal(false)
    }
  }

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center text-muted-foreground">
        불러오는 중...
      </div>
    )
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      {/* 프로필 헤더 */}
      <div className="flex items-start gap-6">
        <Avatar className="w-20 h-20 text-2xl">
          <AvatarFallback>{user.nickname[0]}</AvatarFallback>
        </Avatar>

        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-bold truncate">{user.nickname}</h1>
          {user.introduction && (
            <p className="text-sm text-muted-foreground mt-1 whitespace-pre-wrap">
              {user.introduction}
            </p>
          )}

          {/* 팔로워/팔로잉 카운트 */}
          <div className="flex gap-6 mt-3 text-sm">
            <button
              onClick={() => openModal('followers')}
              className="hover:underline text-left"
            >
              <span className="font-semibold">{followers.length}</span>{' '}
              <span className="text-muted-foreground">팔로워</span>
            </button>
            <button
              onClick={() => openModal('followings')}
              className="hover:underline text-left"
            >
              <span className="font-semibold">{followings.length}</span>{' '}
              <span className="text-muted-foreground">팔로잉</span>
            </button>
          </div>

          {/* 액션 버튼 */}
          {!isMe && (
            <div className="flex gap-2 mt-4">
              <Button
                size="sm"
                variant={isFollowing ? 'outline' : 'default'}
                onClick={handleFollow}
                disabled={followLoading}
              >
                {isFollowing ? '언팔로우' : '팔로우'}
              </Button>
              <Button size="sm" variant="outline" onClick={handleChat}>
                채팅하기
              </Button>
            </div>
          )}

          {isMe && (
            <div className="mt-4">
              <Button size="sm" variant="outline" onClick={() => navigate('/settings')}>
                프로필 편집
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* 팔로워/팔로잉 모달 */}
      <Dialog open={listModal !== null} onOpenChange={open => !open && setListModal(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>
              {listModal === 'followers' ? '팔로워' : '팔로잉'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {loadingModal && (
              <p className="text-sm text-muted-foreground text-center py-4">불러오는 중...</p>
            )}
            {!loadingModal && modalUsers.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">아직 없습니다.</p>
            )}
            {modalUsers.map(u => (
              <button
                key={u.id}
                className="flex items-center gap-3 w-full hover:bg-muted rounded-md px-2 py-1.5 transition-colors"
                onClick={() => {
                  setListModal(null)
                  navigate(`/users/${u.id}`)
                }}
              >
                <Avatar className="w-8 h-8">
                  <AvatarFallback className="text-xs">{u.nickname[0]}</AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium">{u.nickname}</span>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
