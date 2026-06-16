// JWT를 디코딩해서 userId를 꺼내는 간단한 훅
export function useAuth() {
  const token = localStorage.getItem('accessToken')

  if (!token) return { isLoggedIn: false, userId: null }

  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    return { isLoggedIn: true, userId: payload.sub as string }
  } catch {
    return { isLoggedIn: false, userId: null }
  }
}

export function logout() {
  localStorage.removeItem('accessToken')
  localStorage.removeItem('refreshToken')
  window.location.href = '/login'
}
