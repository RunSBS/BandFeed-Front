import { useState, useEffect } from 'react'
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import { wikiApi } from '@/api/wiki'
import { bandApi } from '@/api/band'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { InstrumentSelectModal } from './WikiSongPage'
import type { Band } from '@/types'

export default function WikiWritePage() {
  const { songId } = useParams<{ songId: string }>()
  const navigate = useNavigate()
  const location = useLocation()

  const [instruments, setInstruments] = useState<string[]>(location.state?.instruments ?? [])
  const [modalOpen, setModalOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const [myBands, setMyBands] = useState<Band[]>([])
  const [selectedBand, setSelectedBand] = useState<Band | null>(null)

  useEffect(() => {
    bandApi.getMyBands()
      .then(bands => {
        setMyBands(bands)
        if (bands.length === 1) setSelectedBand(bands[0])
      })
      .catch(() => {})
  }, [])

  const handleSubmit = async () => {
    if (!songId) return
    if (instruments.length === 0) {
      alert('악기를 최소 1개 선택해주세요.')
      return
    }
    if (!title.trim() || !content.trim()) {
      alert('제목과 내용을 입력해주세요.')
      return
    }
    setSubmitting(true)
    try {
      const post = await wikiApi.createPost(
        songId,
        selectedBand?.id ?? null,
        selectedBand?.name ?? null,
        null,
        title.trim(),
        content.trim()
      )
      await Promise.all(instruments.map(inst => wikiApi.addInstrumentConfig(post.id, inst)))
      navigate(`/wiki/${songId}/posts/${post.id}`)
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

      {/* 소속 밴드 선택 */}
      {myBands.length > 0 && (
        <section className="space-y-2">
          <span className="text-sm font-medium">소속 밴드</span>
          <div className="flex flex-wrap gap-2">
            {myBands.map(band => (
              <button
                key={band.id}
                onClick={() => setSelectedBand(prev => prev?.id === band.id ? null : band)}
                className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                  selectedBand?.id === band.id
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'border-border hover:bg-muted'
                }`}
              >
                {band.name}
              </button>
            ))}
          </div>
          {!selectedBand && (
            <p className="text-xs text-muted-foreground">밴드를 선택하지 않으면 개인 글로 작성됩니다.</p>
          )}
        </section>
      )}

      {/* 악기 구성 */}
      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">악기 구성</span>
          <Button variant="outline" size="sm" onClick={() => setModalOpen(true)}>수정</Button>
        </div>
        <div className="flex flex-wrap gap-2 min-h-[36px]">
          {instruments.length === 0 ? (
            <p className="text-sm text-muted-foreground">선택된 악기가 없습니다.</p>
          ) : (
            instruments.map(name => (
              <span key={name} className="px-3 py-1 rounded-full bg-primary/10 text-primary text-sm">
                {name}
              </span>
            ))
          )}
        </div>
      </section>

      {/* 글 작성 */}
      <section className="space-y-3">
        <Input
          placeholder="제목"
          value={title}
          onChange={e => setTitle(e.target.value)}
        />
        <textarea
          className="w-full min-h-[400px] rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
          placeholder="합주 경험, 악보 설명, 연주 팁 등을 자유롭게 작성하세요."
          value={content}
          onChange={e => setContent(e.target.value)}
        />
      </section>

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => navigate(-1)}>취소</Button>
        <Button onClick={handleSubmit} disabled={submitting}>
          {submitting ? '작성 중...' : '작성 완료'}
        </Button>
      </div>

      <InstrumentSelectModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        initialSelected={instruments}
        onConfirm={setInstruments}
      />
    </div>
  )
}
