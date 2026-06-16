import client from './client'

export interface Song {
  id: string
  spotifyTrackId: string
  title: string
  artist: string
  albumName: string
  albumImageUrl: string
  durationMs: number
}

export interface InstrumentConfig {
  id: string
  songId: string
  instrumentType: string
  difficulty: string
  notes: string
}

export interface WikiPost {
  id: string
  songId: string
  authorId: string
  authorNickname: string
  authorProfileImageUrl: string | null
  bandId: string | null
  bandName: string | null
  bandImageUrl: string | null
  title: string
  content: string
  createdAt: string
}

export interface WikiPostPage {
  content: WikiPost[]
  totalPages: number
  totalElements: number
  number: number
}

export const wikiApi = {
  searchSongs: (keyword: string) =>
    client.get<Song[]>('/api/songs', { params: { keyword } }).then(r => r.data),

  getPopularSongs: (limit = 10) =>
    client.get<Song[]>('/api/songs', { params: { sort: 'popular', limit } }).then(r => r.data),

  getSongById: (songId: string) =>
    client.get<Song>(`/api/songs/${songId}`).then(r => r.data),

  getInstrumentConfigs: (postId: string) =>
    client.get<InstrumentConfig[]>(`/api/wiki-posts/${postId}/instruments`).then(r => r.data),

  addInstrumentConfig: (postId: string, instrumentType: string) =>
    client.post<InstrumentConfig>(`/api/wiki-posts/${postId}/instruments`, { instrumentType }).then(r => r.data),

  deleteInstrumentConfig: (postId: string, configId: string) =>
    client.delete(`/api/wiki-posts/${postId}/instruments/${configId}`),

  getPosts: (songId: string, page = 0, size = 20, sort = 'latest') =>
    client
      .get<WikiPostPage>('/api/wiki-posts', { params: { songId, page, size, sort } })
      .then(r => r.data),

  getPostById: (postId: string) =>
    client.get<WikiPost>(`/api/wiki-posts/${postId}`).then(r => r.data),

  createPost: (songId: string, bandId: string | null, bandName: string | null, bandImageUrl: string | null, title: string, content: string) =>
    client.post<WikiPost>('/api/wiki-posts', { songId, bandId, bandName, bandImageUrl, title, content }).then(r => r.data),

  updatePost: (postId: string, title: string, content: string) =>
    client.patch<WikiPost>(`/api/wiki-posts/${postId}`, { title, content }).then(r => r.data),

  deletePost: (postId: string) =>
    client.delete(`/api/wiki-posts/${postId}`),
}
