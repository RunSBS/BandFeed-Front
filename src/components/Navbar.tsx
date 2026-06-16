import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { logout } from '@/hooks/useAuth'
import { bandApi } from '@/api/band'
import { chatApi } from '@/api/chat'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

export default function Navbar() {
  const navigate = useNavigate()
  const [inviteCount, setInviteCount] = useState(0)
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    bandApi.getMyInvitations().then(r => setInviteCount(r.data.length)).catch(() => {})
    chatApi.getUnreadCount().then(r => setUnreadCount(r.count)).catch(() => {})
  }, [])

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
            피드
          </Link>
          <Link
            to="/bands"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            밴드
          </Link>
          <Link
            to="/wiki"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            위키
          </Link>
          <Link
            to="/chat"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            채팅
          </Link>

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
    </header>
  )
}
