import axios from 'axios'
import { getAccessToken, setAccessToken, clearAccessToken } from './tokenStore'

const client = axios.create({
  baseURL: '/api/v1',
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
})

let refreshPromise = null
let loggingOut = false

client.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) {
    loggingOut = false
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

function refreshViaCookie() {
  if (!refreshPromise) {
    refreshPromise = client
      // Sending `null` makes axios emit the literal body `null`, which the
      // backend JSON parser rejects (400) before reaching the route. Send an
      // empty object instead: the refresh token travels in the httpOnly cookie.
      .post('/auth/refresh', {})
      .then(({ data }) => {
        setAccessToken(data.token.accessToken)
        return data.token.accessToken
      })
      .finally(() => {
        refreshPromise = null
      })
  }
  return refreshPromise
}

// Restores the in-memory access token from the httpOnly refresh cookie.
// Shared with the response interceptor so concurrent calls reuse one rotation.
export function refreshSession() {
  return refreshViaCookie()
}

function handleSessionExpired() {
  if (loggingOut) return
  loggingOut = true
  clearAccessToken()
  localStorage.removeItem('mush2_user')
  window.location.assign('/')
}

client.interceptors.response.use(
  (res) => res,
  async (err) => {
    const status = err.response?.status
    const code = err.response?.data?.code
    const url = err.config?.url || ''
    // Skip refresh for auth endpoints (login/register/refresh/logout): a 401
    // there means bad credentials or an expired cookie, not a missing token.
    const isAuthEndpoint = url.startsWith('/auth/')
    // After a page reload the access token lives only in memory, so the first
    // protected request goes out without Authorization and gets a plain 401.
    // In that case (and on an expired token) try to restore the session via
    // the httpOnly refresh cookie before giving up.
    const needsRefresh =
      status === 401 &&
      !isAuthEndpoint &&
      (code === 'TOKEN_EXPIRED' || !getAccessToken())

    if (needsRefresh) {
      try {
        const token = await refreshViaCookie()
        err.config.headers.Authorization = `Bearer ${token}`
        return client(err.config)
      } catch {
        handleSessionExpired()
      }
    }
    return Promise.reject(err)
  }
)

export default client
