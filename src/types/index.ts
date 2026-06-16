// 백엔드 공통 응답 래퍼 — 실제 응답 구조에 맞게 수정 필요
export interface ApiResponse<T> {
  data: T
  message?: string
}

// ── Auth ──────────────────────────────────
export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  accessToken: string
}

export interface User {
  id: number
  email: string
  nickname: string
}

// ── Band ──────────────────────────────────
export interface Band {
  id: number
  name: string
  description: string
  leaderNickname: string
}

// ── Feed ──────────────────────────────────
export interface FeedPost {
  id: number
  content: string
  authorNickname: string
  bandName: string
  createdAt: string
}
