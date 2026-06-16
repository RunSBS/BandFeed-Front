import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { wikiApi, type Song } from '@/api/wiki'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

function msToMinSec(ms: number) {
  const m = Math.floor(ms / 60000)
  const s = Math.floor((ms % 60000) / 1000).toString().padStart(2, '0')
  return `${m}:${s}`
}

function SongCard({ song, onClick }: { song: Song; onClick: () => void }) {
  return (
    <Card
      className="cursor-pointer hover:bg-muted/50 transition-colors"
      onClick={onClick}
    >
      <CardContent className="flex items-center gap-4 py-3">
        {song.albumImageUrl && (
          <img
            src={song.albumImageUrl}
            alt={song.albumName}
            className="w-12 h-12 rounded object-cover shrink-0"
          />
        )}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{song.title}</p>
          <p className="text-xs text-muted-foreground truncate">{song.artist} · {song.albumName}</p>
        </div>
        <span className="text-xs text-muted-foreground shrink-0">{msToMinSec(song.durationMs)}</span>
      </CardContent>
    </Card>
  )
}

export default function WikiSearchPage() {
  const navigate = useNavigate()
  const [keyword, setKeyword] = useState('')
  const [results, setResults] = useState<Song[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)

  const [popularSongs, setPopularSongs] = useState<Song[]>([])
  const [popularLoading, setPopularLoading] = useState(true)

  useEffect(() => {
    wikiApi.getPopularSongs(10)
      .then(setPopularSongs)
      .catch(() => {})
      .finally(() => setPopularLoading(false))
  }, [])

  const handleSearch = async () => {
    if (!keyword.trim()) return
    setLoading(true)
    try {
      const songs = await wikiApi.searchSongs(keyword.trim())
      setResults(songs)
      setSearched(true)
    } catch {
      alert('검색에 실패했습니다.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold mb-1">위키</h1>
        <p className="text-sm text-muted-foreground">곡을 검색하고 악기 구성과 연주 정보를 확인하세요.</p>
      </div>

      <div className="flex gap-2">
        <Input
          placeholder="곡 제목 또는 아티스트 검색"
          value={keyword}
          onChange={e => setKeyword(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSearch()}
        />
        <Button onClick={handleSearch} disabled={loading}>
          {loading ? '검색 중...' : '검색'}
        </Button>
      </div>

      {/* 검색 결과 */}
      {searched && (
        <div className="space-y-2">
          {results.length === 0 ? (
            <p className="text-muted-foreground text-sm">검색 결과가 없습니다.</p>
          ) : (
            results.map(song => (
              <SongCard key={song.id} song={song} onClick={() => navigate(`/wiki/${song.id}`)} />
            ))
          )}
        </div>
      )}

      {/* 인기곡 (검색 전에만 표시) */}
      {!searched && (
        <section className="space-y-3">
          <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">인기곡</h2>
          {popularLoading && (
            <p className="text-sm text-muted-foreground">불러오는 중...</p>
          )}
          {!popularLoading && popularSongs.length === 0 && (
            <p className="text-sm text-muted-foreground">아직 등록된 곡이 없습니다.</p>
          )}
          <div className="space-y-2">
            {popularSongs.map(song => (
              <SongCard key={song.id} song={song} onClick={() => navigate(`/wiki/${song.id}`)} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
