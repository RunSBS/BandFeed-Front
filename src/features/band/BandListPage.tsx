import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { bandApi } from '@/api/band'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { Band } from '@/types'

export default function BandListPage() {
  const navigate = useNavigate()
  const [bands, setBands] = useState<Band[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ name: '', description: '' })
  const [error, setError] = useState('')
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    bandApi.getAll()
      .then((res) => setBands(res.data.content))
      .finally(() => setLoading(false))
  }, [])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setCreating(true)
    try {
      const res = await bandApi.create(form)
      setBands((prev) => [res.data, ...prev])
      setOpen(false)
      setForm({ name: '', description: '' })
      navigate(`/bands/${res.data.id}`)
    } catch {
      setError('밴드 생성에 실패했습니다. 이미 존재하는 밴드명일 수 있습니다.')
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">밴드 목록</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger className="inline-flex h-7 items-center justify-center rounded-[min(var(--radius-md),12px)] bg-primary px-2.5 text-[0.8rem] font-medium text-primary-foreground hover:bg-primary/80 transition-colors">
            밴드 생성
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>새 밴드 만들기</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 pt-2">
              <div className="space-y-1">
                <Label htmlFor="band-name">밴드명</Label>
                <Input
                  id="band-name"
                  placeholder="밴드명 (중복 불가)"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="band-desc">소개</Label>
                <Input
                  id="band-desc"
                  placeholder="밴드 소개"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <Button type="submit" className="w-full" disabled={creating}>
                {creating ? '생성 중...' : '생성'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading && <p className="text-muted-foreground">불러오는 중...</p>}

      {!loading && bands.length === 0 && (
        <p className="text-muted-foreground text-sm">등록된 밴드가 없습니다.</p>
      )}

      <div className="grid gap-3">
        {bands.map((band) => (
          <Card
            key={band.id}
            className="cursor-pointer hover:bg-muted/50 transition-colors"
            onClick={() => navigate(`/bands/${band.id}`)}
          >
            <CardHeader className="pb-1">
              <CardTitle className="text-base">{band.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{band.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
