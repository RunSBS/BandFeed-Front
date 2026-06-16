import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { userApi, type UpdateProfileRequest, type ChangePasswordRequest } from '@/api/user'
import { logout } from '@/hooks/useAuth'
import type { User } from '@/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'

export default function SettingsPage() {
  const navigate = useNavigate()

  const [user, setUser] = useState<User | null>(null)

  // 프로필 수정 폼
  const [nickname, setNickname] = useState('')
  const [introduction, setIntroduction] = useState('')
  const [profileSaving, setProfileSaving] = useState(false)
  const [profileMsg, setProfileMsg] = useState('')

  // 비밀번호 변경 폼
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [pwSaving, setPwSaving] = useState(false)
  const [pwMsg, setPwMsg] = useState('')

  // 탈퇴 확인 모달
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)

  useEffect(() => {
    userApi.getMe().then(r => {
      setUser(r.data)
      setNickname(r.data.nickname)
      setIntroduction(r.data.introduction ?? '')
    }).catch(() => {})
  }, [])

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setProfileSaving(true)
    setProfileMsg('')
    try {
      if (nickname === user?.nickname && introduction === (user?.introduction ?? '')) {
        setProfileMsg('변경된 내용이 없습니다.')
        return
      }
      const body: UpdateProfileRequest = {
        nickname,
        profileImageUrl: user?.profileImageUrl ?? null,
        introduction: introduction || null,
      }
      const res = await userApi.updateProfile(body)
      setUser(res.data)
      setProfileMsg('저장되었습니다.')
    } catch {
      setProfileMsg('저장에 실패했습니다.')
    } finally {
      setProfileSaving(false)
    }
  }

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    setPwMsg('')
    if (newPassword !== confirmPassword) {
      setPwMsg('새 비밀번호가 일치하지 않습니다.')
      return
    }
    setPwSaving(true)
    try {
      const body: ChangePasswordRequest = { currentPassword, newPassword }
      await userApi.changePassword(body)
      setPwMsg('비밀번호가 변경되었습니다.')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch {
      setPwMsg('비밀번호 변경에 실패했습니다. 현재 비밀번호를 확인하세요.')
    } finally {
      setPwSaving(false)
    }
  }

  const handleDeleteAccount = async () => {
    setDeleteLoading(true)
    try {
      await userApi.deleteAccount()
      logout()
    } catch {
      setDeleteLoading(false)
      setDeleteOpen(false)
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
    <div className="max-w-xl mx-auto px-4 py-8 space-y-10">
      <div>
        <h1 className="text-xl font-bold">계정 설정</h1>
        <p className="text-sm text-muted-foreground mt-1">프로필 수정, 비밀번호 변경, 계정 삭제</p>
      </div>

      {/* 프로필 수정 */}
      <section className="space-y-4">
        <h2 className="text-base font-semibold">프로필 수정</h2>
        <form onSubmit={handleProfileSave} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="nickname">닉네임</Label>
            <Input
              id="nickname"
              value={nickname}
              onChange={e => setNickname(e.target.value)}
              maxLength={20}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="introduction">자기소개</Label>
            <textarea
              id="introduction"
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              value={introduction}
              onChange={e => setIntroduction(e.target.value)}
              maxLength={200}
              placeholder="자기소개를 입력하세요"
            />
          </div>
          <div className="flex items-center gap-4">
            <Button type="submit" size="sm" disabled={profileSaving}>
              {profileSaving ? '저장 중...' : '저장'}
            </Button>
            {profileMsg && (
              <span className="text-sm text-muted-foreground">{profileMsg}</span>
            )}
          </div>
        </form>
      </section>

      <Separator />

      {/* 비밀번호 변경 */}
      <section className="space-y-4">
        <h2 className="text-base font-semibold">비밀번호 변경</h2>
        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="currentPassword">현재 비밀번호</Label>
            <Input
              id="currentPassword"
              type="password"
              value={currentPassword}
              onChange={e => setCurrentPassword(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="newPassword">새 비밀번호</Label>
            <Input
              id="newPassword"
              type="password"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="confirmPassword">새 비밀번호 확인</Label>
            <Input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              required
            />
          </div>
          <div className="flex items-center gap-4">
            <Button type="submit" size="sm" disabled={pwSaving}>
              {pwSaving ? '변경 중...' : '변경'}
            </Button>
            {pwMsg && (
              <span className="text-sm text-muted-foreground">{pwMsg}</span>
            )}
          </div>
        </form>
      </section>

      <Separator />

      {/* 회원 탈퇴 */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-destructive">회원 탈퇴</h2>
        <p className="text-sm text-muted-foreground">
          탈퇴하면 모든 데이터가 삭제되며 복구할 수 없습니다.
        </p>
        <Button variant="destructive" size="sm" onClick={() => setDeleteOpen(true)}>
          탈퇴하기
        </Button>
      </section>

      {/* 탈퇴 확인 다이얼로그 */}
      <Dialog open={deleteOpen} onOpenChange={open => !deleteLoading && setDeleteOpen(open)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>정말 탈퇴하시겠습니까?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            모든 계정 데이터(게시글, 댓글, 채팅 기록 등)가 영구 삭제됩니다. 이 작업은 되돌릴 수 없습니다.
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDeleteOpen(false)}
              disabled={deleteLoading}
            >
              취소
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={handleDeleteAccount}
              disabled={deleteLoading}
            >
              {deleteLoading ? '처리 중...' : '탈퇴 확인'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
