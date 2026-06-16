import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { wikiApi, type WikiPost, type InstrumentConfig } from '@/api/wiki'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

export default function WikiPostPage() {
  const { songId, postId } = useParams<{ songId: string; postId: string }>()
  const navigate = useNavigate()
  const { userId } = useAuth()
  const [post, setPost] = useState<WikiPost | null>(null)
  const [instruments, setInstruments] = useState<InstrumentConfig[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [editTitle, setEditTitle] = useState('')
  const [editContent, setEditContent] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!postId) return
    Promise.all([wikiApi.getPostById(postId), wikiApi.getInstrumentConfigs(postId)])
      .then(([p, configs]) => {
        setPost(p)
        setInstruments(configs)
        setEditTitle(p.title)
        setEditContent(p.content)
      })
      .finally(() => setLoading(false))
  }, [postId])

  const handleUpdate = async () => {
    if (!postId || !editTitle.trim() || !editContent.trim()) return
    setSaving(true)
    try {
      const updated = await wikiApi.updatePost(postId, editTitle.trim(), editContent.trim())
      setPost(updated)
      setEditing(false)
    } catch {
      alert('수정에 실패했습니다.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!postId || !confirm('게시글을 삭제하시겠습니까?')) return
    try {
      await wikiApi.deletePost(postId)
      navigate(`/wiki/${songId}`)
    } catch {
      alert('삭제에 실패했습니다.')
    }
  }

  if (loading) return <p className="text-muted-foreground">불러오는 중...</p>
  if (!post) return <p className="text-muted-foreground">게시글을 찾을 수 없습니다.</p>

  const isAuthor = post.authorId === userId
  const nickname = post.authorNickname || '알 수 없음'

  return (
    <div className="space-y-6 max-w-2xl">
      <Button variant="outline" size="sm" onClick={() => navigate(`/wiki/${songId}`)}>
        ← 목록으로
      </Button>

      {editing ? (
        <div className="space-y-3">
          <Input
            value={editTitle}
            onChange={e => setEditTitle(e.target.value)}
            placeholder="제목"
          />
          <textarea
            className="w-full min-h-[300px] rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
            value={editContent}
            onChange={e => setEditContent(e.target.value)}
          />
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={() => setEditing(false)}>취소</Button>
            <Button onClick={handleUpdate} disabled={saving}>
              {saving ? '저장 중...' : '저장'}
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="space-y-2">
            <h1 className="text-xl font-semibold">{post.title}</h1>

            {/* 작성자 정보 */}
            <div className="flex items-center gap-2">
              <Link to={`/users/${post.authorId}`} className="flex items-center gap-2 hover:underline">
                <Avatar className="w-6 h-6">
                  <AvatarFallback className="text-[10px]">{nickname[0]}</AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium">{nickname}</span>
              </Link>
              {post.bandName && (
                <>
                  <span className="text-xs text-muted-foreground">·</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                    {post.bandName}
                  </span>
                </>
              )}
              <span className="text-xs text-muted-foreground">·</span>
              <span className="text-xs text-muted-foreground">
                {new Date(post.createdAt).toLocaleDateString('ko-KR')}
              </span>
            </div>
          </div>

          {instruments.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {instruments.map(cfg => (
                <span key={cfg.id} className="px-2.5 py-1 rounded-full bg-muted text-sm">{cfg.instrumentType}</span>
              ))}
            </div>
          )}

          <div className="text-sm whitespace-pre-wrap leading-relaxed">{post.content}</div>

          {isAuthor && (
            <div className="flex gap-2 pt-4 border-t">
              <Button size="sm" variant="outline" onClick={() => setEditing(true)}>수정</Button>
              <Button size="sm" variant="outline" onClick={handleDelete} className="text-destructive">
                삭제
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
