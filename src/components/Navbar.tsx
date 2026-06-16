import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { logout, useAuth } from '@/hooks/useAuth'
import { bandApi } from '@/api/band'
import { chatApi } from '@/api/chat'
import { userApi } from '@/api/user'
import type { User } from '@/types'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'

export default function Navbar() {
  const navigate = useNavigate()
  const { userId } = useAuth()
  const [inviteCount, setInviteCount] = useState(0)
  const [unreadCount, setUnreadCount] = useState(0)

  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<User[]>([])
  const [searching, setSearching] = useState(false)

  useEffect(() => {
    bandApi.getMyInvitations().then(r => setInviteCount(r.data.length)).catch(() => {})
    chatApi.getUnreadCount().then(r => setUnreadCount(r.count)).catch(() => {})
  }, [])

  useEffect(() => {
    if (!searchQuery.trim()) { setSearchResults([]); return }
    const timer = setTimeout(() => {
      setSearching(true)
      userApi.searchByNickname(searchQuery.trim())
        .then(r => setSearchResults(r.data))
        .catch(() => setSearchResults([]))
        .finally(() => setSearching(false))
    }, 300)
    return () => clearTimeout(timer)
  }, [searchQuery])

  const totalNotifications = inviteCount + unreadCount

  return (
    <header className="border-b bg-background sticky top-0 z-50">
      <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="font-bold text-lg tracking-tight">
          BandFeed
        </Link>

        <nav className="flex items-center gap-4">
          <Link
            to="/"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            위키
          </Link>
          <Link
            to="/bands"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            밴드
          </Link>
          <Link
            to="/chat"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            채팅
          </Link>

          {/* 유저 검색 버튼 */}
          <button
            onClick={() => { setSearchOpen(true); setSearchQuery(''); setSearchResults([]) }}
            className="text-muted-foreground hover:text-foreground transition-colors"
            aria-label="유저 검색"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
          </button>

          <DropdownMenu>
            <DropdownMenuTrigger className="relative rounded-full w-8 h-8 p-0 flex items-center justify-center outline-none">
              <Avatar className="w-8 h-8">
                <AvatarFallback className="text-xs">나</AvatarFallback>
              </Avatar>
              {totalNotifications > 0 && (
                <span className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground text-[10px] font-bold rounded-full min-w-[16px] h-4 flex items-center justify-center px-1 leading-none">
                  {totalNotifications}
                </span>
              )}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {userId && (
                <DropdownMenuItem onClick={() => navigate(`/users/${userId}`)}>
                  내 프로필
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={() => navigate('/settings')}>
                계정 설정
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate('/notifications')}>
                알림
                {inviteCount > 0 && (
                  <span className="ml-auto text-xs text-muted-foreground">
                    밴드 초대 {inviteCount}건
                  </span>
                )}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate('/chat')}>
                채팅
                {unreadCount > 0 && (
                  <span className="ml-auto text-xs text-muted-foreground">
                    읽지 않은 메시지 {unreadCount}건
                  </span>
                )}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={logout}
                className="text-destructive focus:text-destructive"
              >
                로그아웃
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>
      </div>

      {/* 유저 검색 다이얼로그 */}
      <Dialog open={searchOpen} onOpenChange={open => { setSearchOpen(open); if (!open) setSearchQuery('') }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>유저 검색</DialogTitle>
          </DialogHeader>
          <Input
            autoFocus
            placeholder="닉네임으로 검색"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
          <div className="space-y-1 max-h-64 overflow-y-auto">
            {searching && (
              <p className="text-sm text-muted-foreground text-center py-3">검색 중...</p>
            )}
            {!searching && searchQuery && searchResults.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-3">검색 결과가 없습니다.</p>
            )}
            {searchResults.map(u => (
              <button
                key={u.id}
                className="flex items-center gap-3 w-full hover:bg-muted rounded-md px-2 py-2 transition-colors"
                onClick={() => { setSearchOpen(false); navigate(`/users/${u.id}`) }}
              >
                <Avatar className="w-8 h-8">
                  <AvatarFallback className="text-xs">{u.nickname[0]}</AvatarFallback>
                </Avatar>
                <div className="text-left">
                  <p className="text-sm font-medium">{u.nickname}</p>
                  {u.introduction && (
                    <p className="text-xs text-muted-foreground truncate max-w-[180px]">{u.introduction}</p>
                  )}
                </div>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </header>
  )
}
