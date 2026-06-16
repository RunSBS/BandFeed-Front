import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { wikiApi, type Song, type WikiPost } from '@/api/wiki'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

export const PRESET_INSTRUMENTS = ['드럼', '일렉기타', '베이스기타', '어쿠스틱기타', '건반', '보컬', '신디사이저', '퍼커션']

function msToMinSec(ms: number) {
  const m = Math.floor(ms / 60000)
  const s = Math.floor((ms % 60000) / 1000).toString().padStart(2, '0')
  return `${m}:${s}`
}

// ── 악기 선택 모달 ────────────────────────────────────────────────────────────
interface InstrumentModalProps {
  open: boolean
  onClose: () => void
  initialSelected?: string[]
  onConfirm: (instruments: string[]) => void
}

export function InstrumentSelectModal({ open, onClose, initialSelected = [], onConfirm }: InstrumentModalProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set(initialSelected))
  const [customInput, setCustomInput] = useState('')
  const [customInstruments, setCustomInstruments] = useState<string[]>(
    initialSelected.filter(i => !PRESET_INSTRUMENTS.includes(i))
  )

  useEffect(() => {
    if (open) {
      setSelected(new Set(initialSelected))
      setCustomInstruments(initialSelected.filter(i => !PRESET_INSTRUMENTS.includes(i)))
    }
  }, [open])

  const toggle = (name: string) => {
    setSelected(prev => {
      const next = new Set(prev)
      next.has(name) ? next.delete(name) : next.add(name)
      return next
    })
  }

  const addCustom = () => {
    const name = customInput.trim()
    if (!name) return
    if ([...PRESET_INSTRUMENTS, ...customInstruments].includes(name)) {
      setCustomInput('')
      return
    }
    setCustomInstruments(prev => [...prev, name])
    setSelected(prev => new Set([...prev, name]))
    setCustomInput('')
  }

  const handleConfirm = () => {
    if (selected.size === 0) {
      alert('악기를 최소 1개 선택해주세요.')
      return
    }
    onConfirm([...selected])
    onClose()
  }

  const allInstruments = [...PRESET_INSTRUMENTS, ...customInstruments]

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>악기 구성 선택</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">합주에 사용한 악기를 선택해주세요.</p>

          <div className="flex flex-wrap gap-2">
            {allInstruments.map(name => {
              const isSelected = selected.has(name)
              return (
                <button
                  key={name}
                  onClick={() => toggle(name)}
                  className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                    isSelected
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background text-foreground border-input hover:bg-muted'
                  }`}
                >
                  {name}
                </button>
              )
            })}
          </div>

          <div className="flex gap-2">
            <Input
              placeholder="직접 입력 (예: 섹소폰, 바이올린)"
              value={customInput}
              onChange={e => setCustomInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addCustom()}
            />
            <Button variant="outline" onClick={addCustom}>추가</Button>
          </div>

          {selected.size > 0 && (
            <p className="text-xs text-muted-foreground">{selected.size}개 선택됨</p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={onClose}>취소</Button>
            <Button onClick={handleConfirm}>선택 완료</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// ── 곡 상세 페이지 ────────────────────────────────────────────────────────────
export default function WikiSongPage() {
  const { songId } = useParams<{ songId: string }>()
  const navigate = useNavigate()
  const [song, setSong] = useState<Song | null>(null)
  const [posts, setPosts] = useState<WikiPost[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    if (!songId) return
    Promise.all([
      wikiApi.getSongById(songId),
      wikiApi.getPosts(songId),
    ])
      .then(([s, page]) => {
        setSong(s)
        setPosts(page.content)
      })
      .finally(() => setLoading(false))
  }, [songId])

  const handleInstrumentsConfirmed = (instruments: string[]) => {
    navigate(`/wiki/${songId}/write`, { state: { instruments } })
  }

  if (loading) return <p className="text-muted-foreground">불러오는 중...</p>
  if (!song) return <p className="text-muted-foreground">곡을 찾을 수 없습니다.</p>

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        {song.albumImageUrl && (
          <img
            src={song.albumImageUrl}
            alt={song.albumName}
            className="w-16 h-16 rounded object-cover shrink-0"
          />
        )}
        <div>
          <h1 className="text-xl font-semibold">{song.title}</h1>
          <p className="text-sm text-muted-foreground">{song.artist} · {song.albumName} · {msToMinSec(song.durationMs)}</p>
        </div>
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
            게시글 {posts.length > 0 && `(${posts.length})`}
          </h2>
          <Button size="sm" onClick={() => setModalOpen(true)}>글 작성</Button>
        </div>

        {posts.length === 0 ? (
          <p className="text-sm text-muted-foreground">아직 작성된 글이 없습니다. 첫 번째로 글을 남겨보세요!</p>
        ) : (
          <div className="space-y-2">
            {posts.map(post => (
              <Card
                key={post.id}
                className="cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={() => navigate(`/wiki/${songId}/posts/${post.id}`)}
              >
                <CardContent className="py-4 space-y-2">
                  <p className="text-sm font-medium">{post.title}</p>
                  <div className="flex items-center gap-2">
                    <Avatar className="w-5 h-5">
                      <AvatarFallback className="text-[9px]">
                        {(post.authorNickname || '?')[0]}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-xs text-muted-foreground">{post.authorNickname}</span>
                    {post.bandName && (
                      <>
                        <span className="text-xs text-muted-foreground">·</span>
                        <span className="text-xs px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground">
                          {post.bandName}
                        </span>
                      </>
                    )}
                    <span className="text-xs text-muted-foreground">·</span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(post.createdAt).toLocaleDateString('ko-KR')}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      <InstrumentSelectModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={handleInstrumentsConfirmed}
      />
    </div>
  )
}
