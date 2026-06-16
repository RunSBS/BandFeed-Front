import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { TimelinePost } from '@/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

interface Props {
  bandId: string
  posts: TimelinePost[]
}

const DAYS = ['일', '월', '화', '수', '목', '금', '토']

function formatDate(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export default function BandCalendar({ bandId, posts }: Props) {
  const navigate = useNavigate()
  const today = new Date()
  const [viewYear, setViewYear] = useState(today.getFullYear())
  const [viewMonth, setViewMonth] = useState(today.getMonth()) // 0-indexed
  const [selectedDate, setSelectedDate] = useState<string | null>(null)

  // 날짜별 게시글 맵
  const postsByDate = posts.reduce<Record<string, TimelinePost[]>>((acc, post) => {
    const date = formatDate(new Date(post.createdAt))
    if (!acc[date]) acc[date] = []
    acc[date].push(post)
    return acc
  }, {})

  // 달력 날짜 계산
  const firstDay = new Date(viewYear, viewMonth, 1).getDay() // 0=일
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]
  // 6주 고정
  while (cells.length < 42) cells.push(null)

  const prevMonth = () => {
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11) }
    else setViewMonth(m => m - 1)
    setSelectedDate(null)
  }
  const nextMonth = () => {
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0) }
    else setViewMonth(m => m + 1)
    setSelectedDate(null)
  }

  const handleDayClick = (day: number) => {
    const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    setSelectedDate(prev => prev === dateStr ? null : dateStr)
  }

  const selectedPosts = selectedDate ? (postsByDate[selectedDate] ?? []) : []
  const todayStr = formatDate(today)

  return (
    <div className="space-y-4">
      {/* 달력 헤더 */}
      <div className="flex items-center justify-between">
        <button onClick={prevMonth} className="p-1 rounded hover:bg-muted transition-colors text-muted-foreground">‹</button>
        <span className="text-sm font-medium">{viewYear}년 {viewMonth + 1}월</span>
        <button onClick={nextMonth} className="p-1 rounded hover:bg-muted transition-colors text-muted-foreground">›</button>
      </div>

      {/* 요일 헤더 */}
      <div className="grid grid-cols-7 text-center">
        {DAYS.map((d, i) => (
          <span key={d} className={`text-xs font-medium py-1 ${i === 0 ? 'text-destructive' : i === 6 ? 'text-blue-500' : 'text-muted-foreground'}`}>
            {d}
          </span>
        ))}
      </div>

      {/* 날짜 셀 */}
      <div className="grid grid-cols-7 gap-y-1">
        {cells.map((day, idx) => {
          if (!day) return <div key={`empty-${idx}`} />
          const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
          const hasPosts = !!postsByDate[dateStr]
          const isToday = dateStr === todayStr
          const isSelected = dateStr === selectedDate
          const dow = idx % 7

          return (
            <button
              key={dateStr}
              onClick={() => handleDayClick(day)}
              className={`relative flex flex-col items-center py-1.5 rounded-lg transition-colors text-xs
                ${isSelected ? 'bg-primary text-primary-foreground' : isToday ? 'bg-muted font-semibold' : 'hover:bg-muted'}
                ${dow === 0 && !isSelected ? 'text-destructive' : ''}
                ${dow === 6 && !isSelected ? 'text-blue-500' : ''}
              `}
            >
              {day}
              {hasPosts && (
                <span className={`w-1 h-1 rounded-full mt-0.5 ${isSelected ? 'bg-primary-foreground' : 'bg-primary'}`} />
              )}
            </button>
          )
        })}
      </div>

      {/* 선택된 날짜 게시글 */}
      {selectedDate && (
        <div className="space-y-2 pt-2 border-t">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">{selectedDate.replace(/-/g, '.')} 게시글</p>
            <Button size="sm" onClick={() => navigate(`/bands/${bandId}/write`)}>글 작성</Button>
          </div>

          {selectedPosts.length === 0 ? (
            <p className="text-sm text-muted-foreground">이 날의 게시글이 없습니다.</p>
          ) : (
            selectedPosts.map(post => (
              <Card
                key={post.id}
                className="cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={() => navigate(`/posts/${post.id}`)}
              >
                <CardContent className="py-3">
                  <p className="text-sm font-medium">{post.title}</p>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      {/* 날짜 미선택 시 글 작성 버튼 */}
      {!selectedDate && (
        <div className="pt-2 border-t flex justify-end">
          <Button size="sm" onClick={() => navigate(`/bands/${bandId}/write`)}>글 작성</Button>
        </div>
      )}
    </div>
  )
}
