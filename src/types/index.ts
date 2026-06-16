// ── Auth ──────────────────────────────────
export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  accessToken: string
  refreshToken: string
}

export interface SignupRequest {
  email: string
  password: string
  nickname: string
}

// ── User ──────────────────────────────────
export interface User {
  id: string
  email: string
  nickname: string
  profileImageUrl: string | null
  introduction: string | null
  role: string
  createdAt: string
}

// ── Band ──────────────────────────────────
export interface Band {
  id: string
  name: string
  description: string
  leaderId: string
  createdAt: string
}

export interface BandMember {
  userId: string
  bandId: string
  role: string
  status: string
  joinedAt: string
}

export interface CreateBandRequest {
  name: string
  description: string
}

// ── Feed ──────────────────────────────────
export interface TimelinePost {
  id: string
  bandId: string
  authorId: string
  title: string
  content: string
  createdAt: string
}

export interface Comment {
  id: string
  postId: string
  authorId: string
  content: string
  createdAt: string
}

// ── Page (Spring Page 응답) ────────────────
export interface Page<T> {
  content: T[]
  totalPages: number
  totalElements: number
  number: number
  size: number
}
