import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { feedApi } from '@/api/feed'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export default function PostWritePage() {
  const { bandId } = useParams<{ bandId: string }>()
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async () => {
    if (!bandId || !title.trim() || !content.trim()) {
      alert('제목과 내용을 입력해주세요.')
      return
    }
    setSubmitting(true)
    try {
      const post = await feedApi.createPost(bandId, title.trim(), content.trim())
      navigate(`/posts/${post.id}`)
    } catch {
      alert('글 작성에 실패했습니다.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="outline" size="sm" onClick={() => navigate(-1)}>← 뒤로</Button>
        <h1 className="text-lg font-semibold">글 작성</h1>
        <div className="w-16" />
      </div>

      <div className="space-y-3">
        <Input
          placeholder="제목"
          value={title}
          onChange={e => setTitle(e.target.value)}
        />
        <textarea
          className="w-full min-h-[400px] rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
          placeholder="내용을 입력하세요."
          value={content}
          onChange={e => setContent(e.target.value)}
        />
      </div>

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => navigate(-1)}>취소</Button>
        <Button onClick={handleSubmit} disabled={submitting}>
          {submitting ? '작성 중...' : '작성 완료'}
        </Button>
      </div>
    </div>
  )
}
