import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { feedApi } from '@/api/feed'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { TimelinePost } from '@/types'

export default function FeedPage() {
  const navigate = useNavigate()
  const [posts, setPosts] = useState<TimelinePost[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    feedApi.getFeed()
      .then(res => setPosts(res.data.content))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p className="text-muted-foreground">불러오는 중...</p>

  if (posts.length === 0) {
    return (
      <div className="text-center py-20 text-muted-foreground">
        <p className="text-lg font-medium">피드가 비어있습니다</p>
        <p className="text-sm mt-1">밴드에 가입하면 멤버들의 게시글이 여기에 표시됩니다.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">피드</h1>
      {posts.map(post => (
        <Card
          key={post.id}
          className="cursor-pointer hover:bg-muted/50 transition-colors"
          onClick={() => navigate(`/posts/${post.id}`)}
        >
          <CardHeader className="pb-2">
            <CardTitle className="text-base">{post.title}</CardTitle>
            <p className="text-xs text-muted-foreground">
              {new Date(post.createdAt).toLocaleDateString('ko-KR')}
            </p>
          </CardHeader>
          <CardContent>
            <p className="text-sm whitespace-pre-wrap line-clamp-3">{post.content}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
