import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { feedApi } from '@/api/feed'
import { userApi } from '@/api/user'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import type { TimelinePost, Comment } from '@/types'

export default function PostDetailPage() {
  const { postId } = useParams<{ postId: string }>()
  const navigate = useNavigate()
  const { userId } = useAuth()

  const [post, setPost] = useState<TimelinePost | null>(null)
  const [comments, setComments] = useState<Comment[]>([])
  const [nicknameMap, setNicknameMap] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)

  const [editing, setEditing] = useState(false)
  const [editTitle, setEditTitle] = useState('')
  const [editContent, setEditContent] = useState('')
  const [saving, setSaving] = useState(false)

  const [commentInput, setCommentInput] = useState('')
  const [submittingComment, setSubmittingComment] = useState(false)

  useEffect(() => {
    if (!postId) return
    Promise.all([feedApi.getPostById(postId), feedApi.getComments(postId)])
      .then(async ([p, c]) => {
        setPost(p)
        setComments(c)
        setEditTitle(p.title)
        setEditContent(p.content)

        // 작성자 + 댓글 작성자 닉네임 일괄 조회
        const userIds = [...new Set([p.authorId, ...c.map(cm => cm.authorId)])]
        const entries = await Promise.all(
          userIds.map(async id => {
            try {
              const res = await userApi.getById(id)
              return [id, res.data.nickname] as const
            } catch {
              return [id, '알 수 없음'] as const
            }
          })
        )
        setNicknameMap(Object.fromEntries(entries))
      })
      .finally(() => setLoading(false))
  }, [postId])

  const handleUpdate = async () => {
    if (!postId || !editTitle.trim() || !editContent.trim()) return
    setSaving(true)
    try {
      const updated = await feedApi.updatePost(postId, editTitle.trim(), editContent.trim())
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
      await feedApi.deletePost(postId)
      navigate(-1)
    } catch {
      alert('삭제에 실패했습니다.')
    }
  }

  const handleAddComment = async () => {
    if (!postId || !commentInput.trim()) return
    setSubmittingComment(true)
    try {
      const comment = await feedApi.createComment(postId, commentInput.trim())
      setComments(prev => [...prev, comment])
      // 새 댓글 작성자 닉네임 추가
      if (!nicknameMap[comment.authorId]) {
        userApi.getById(comment.authorId)
          .then(res => setNicknameMap(prev => ({ ...prev, [comment.authorId]: res.data.nickname })))
          .catch(() => {})
      }
      setCommentInput('')
    } catch {
      alert('댓글 작성에 실패했습니다.')
    } finally {
      setSubmittingComment(false)
    }
  }

  const handleDeleteComment = async (commentId: string) => {
    if (!postId || !confirm('댓글을 삭제하시겠습니까?')) return
    try {
      await feedApi.deleteComment(postId, commentId)
      setComments(prev => prev.filter(c => c.id !== commentId))
    } catch {
      alert('댓글 삭제에 실패했습니다.')
    }
  }

  if (loading) return <p className="text-muted-foreground">불러오는 중...</p>
  if (!post) return <p className="text-muted-foreground">게시글을 찾을 수 없습니다.</p>

  const isAuthor = post.authorId === userId
  const authorNickname = nicknameMap[post.authorId] ?? '...'

  return (
    <div className="max-w-2xl space-y-6">
      <Button variant="outline" size="sm" onClick={() => navigate(-1)}>← 뒤로</Button>

      {/* 게시글 */}
      {editing ? (
        <div className="space-y-3">
          <Input value={editTitle} onChange={e => setEditTitle(e.target.value)} placeholder="제목" />
          <textarea
            className="w-full min-h-[200px] rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
            value={editContent}
            onChange={e => setEditContent(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setEditing(false)}>취소</Button>
            <Button onClick={handleUpdate} disabled={saving}>{saving ? '저장 중...' : '저장'}</Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="space-y-2">
            <h1 className="text-xl font-semibold">{post.title}</h1>
            <div className="flex items-center gap-2">
              <Link to={`/users/${post.authorId}`} className="flex items-center gap-2 hover:underline">
                <Avatar className="w-6 h-6">
                  <AvatarFallback className="text-[10px]">{authorNickname[0]}</AvatarFallback>
                </Avatar>
                <span className="text-sm text-muted-foreground">{authorNickname}</span>
              </Link>
              <span className="text-xs text-muted-foreground">·</span>
              <span className="text-xs text-muted-foreground">
                {new Date(post.createdAt).toLocaleDateString('ko-KR')}
              </span>
            </div>
          </div>

          <p className="text-sm whitespace-pre-wrap leading-relaxed">{post.content}</p>

          {isAuthor && (
            <div className="flex gap-2 pt-2 border-t">
              <Button size="sm" variant="outline" onClick={() => setEditing(true)}>수정</Button>
              <Button size="sm" variant="outline" onClick={handleDelete} className="text-destructive">삭제</Button>
            </div>
          )}
        </div>
      )}

      {/* 댓글 */}
      <section className="space-y-3">
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
          댓글 {comments.length > 0 && `(${comments.length})`}
        </h2>

        <div className="space-y-2">
          {comments.length === 0 ? (
            <p className="text-sm text-muted-foreground">첫 댓글을 남겨보세요.</p>
          ) : (
            comments.map(comment => {
              const nickname = nicknameMap[comment.authorId] ?? '...'
              return (
                <Card key={comment.id}>
                  <CardContent className="py-3 flex items-start justify-between gap-3">
                    <div className="flex gap-2 flex-1">
                      <Avatar className="w-7 h-7 shrink-0 mt-0.5">
                        <AvatarFallback className="text-xs">{nickname[0]}</AvatarFallback>
                      </Avatar>
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2">
                          <Link to={`/users/${comment.authorId}`} className="text-xs font-medium hover:underline">{nickname}</Link>
                          <span className="text-xs text-muted-foreground">
                            {new Date(comment.createdAt).toLocaleDateString('ko-KR')}
                          </span>
                        </div>
                        <p className="text-sm">{comment.content}</p>
                      </div>
                    </div>
                    {comment.authorId === userId && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="shrink-0 text-destructive hover:text-destructive"
                        onClick={() => handleDeleteComment(comment.id)}
                      >
                        삭제
                      </Button>
                    )}
                  </CardContent>
                </Card>
              )
            })
          )}
        </div>

        <div className="flex gap-2">
          <Input
            placeholder="댓글을 입력하세요"
            value={commentInput}
            onChange={e => setCommentInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAddComment()}
          />
          <Button onClick={handleAddComment} disabled={submittingComment}>등록</Button>
        </div>
      </section>
    </div>
  )
}
