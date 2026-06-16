import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { LoginPage } from '@/features/auth'
import Layout from '@/components/Layout'
import PrivateRoute from '@/components/PrivateRoute'
import FeedPage from '@/features/feed/FeedPage'
import PostDetailPage from '@/features/feed/PostDetailPage'
import PostWritePage from '@/features/feed/PostWritePage'
import BandListPage from '@/features/band/BandListPage'
import BandDetailPage from '@/features/band/BandDetailPage'
import NotificationsPage from '@/features/band/NotificationsPage'
import ChatListPage from '@/features/chat/ChatListPage'
import ChatRoomPage from '@/features/chat/ChatRoomPage'
import WikiSearchPage from '@/features/wiki/WikiSearchPage'
import WikiSongPage from '@/features/wiki/WikiSongPage'
import WikiWritePage from '@/features/wiki/WikiWritePage'
import WikiPostPage from '@/features/wiki/WikiPostPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route
          element={
            <PrivateRoute>
              <Layout />
            </PrivateRoute>
          }
        >
          <Route index element={<FeedPage />} />
          <Route path="posts/:postId" element={<PostDetailPage />} />
          <Route path="bands" element={<BandListPage />} />
          <Route path="bands/:bandId" element={<BandDetailPage />} />
          <Route path="bands/:bandId/write" element={<PostWritePage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="chat" element={<ChatListPage />} />
          <Route path="chat/:roomId" element={<ChatRoomPage />} />
          <Route path="wiki" element={<WikiSearchPage />} />
          <Route path="wiki/:songId" element={<WikiSongPage />} />
          <Route path="wiki/:songId/write" element={<WikiWritePage />} />
          <Route path="wiki/:songId/posts/:postId" element={<WikiPostPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
