const API_URL = import.meta.env.VITE_AUTH_API_URL?.replace(/\/$/, '')
const USERS_KEY = 'equine-exchange:auth-users:v1'
const TOKEN_KEY = 'equine-exchange:auth-token'
const DEMO_TOKEN_PEPPER = import.meta.env.VITE_DEMO_AUTH_SECRET || 'equine-exchange-demo-only'
const DEMO_ACCOUNTS = {
  'admin@example.com': { id: 'demo-admin', name: 'Admin', email: 'admin@example.com', role: 'admin' },
  'user@example.com': { id: 'demo-user', name: 'User', email: 'user@example.com', role: 'user' },
}

function base64Url(value) {
  return btoa(value).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

async function sha256(text) {
  if (globalThis.crypto?.subtle) {
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
    return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, '0')).join('')
  }
  let hash = 2166136261
  for (const char of text) {
    hash ^= char.charCodeAt(0)
    hash = Math.imul(hash, 16777619)
  }
  return (hash >>> 0).toString(16)
}

function randomString(length = 24) {
  if (globalThis.crypto?.getRandomValues) {
    const values = crypto.getRandomValues(new Uint8Array(length))
    return Array.from(values, (value) => value.toString(16).padStart(2, '0')).join('')
  }
  return `${Date.now()}-${Math.random()}`
}

function readUsers() {
  try {
    const value = JSON.parse(localStorage.getItem(USERS_KEY) || '[]')
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

async function apiRequest(path, payload) {
  const response = await fetch(`${API_URL}/auth/${path}`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': getCsrfToken() },
    body: JSON.stringify(payload),
  })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(body?.message || 'Authentication request failed.')
  return body
}

function getApiAuthResult(body) {
  const { user, token } = body || {}
  if (
    !user
    || typeof user.id !== 'string'
    || typeof user.email !== 'string'
    || typeof token !== 'string'
    || !token
  ) {
    throw new Error('Authentication response was incomplete.')
  }
  return {
    user: {
      id: user.id,
      name: typeof user.name === 'string' ? user.name : user.email,
      email: user.email,
      role: user.role === 'admin' ? 'admin' : 'user',
    },
    token,
  }
}

export function getCsrfToken() {
  let token = sessionStorage.getItem('equine-exchange:csrf')
  if (!token) {
    token = randomString()
    sessionStorage.setItem('equine-exchange:csrf', token)
  }
  return token
}

export function readStoredToken() {
  return sessionStorage.getItem(TOKEN_KEY)
}

export function storeToken(token) {
  if (token) sessionStorage.setItem(TOKEN_KEY, token)
  else sessionStorage.removeItem(TOKEN_KEY)
}

export function getTokenUser(token) {
  if (!token) return null
  try {
    const payloadPart = token.split('.')[1]
    const payload = JSON.parse(atob(payloadPart.replace(/-/g, '+').replace(/_/g, '/')))
    if (payload.exp && payload.exp * 1000 <= Date.now()) return null
    if (!payload.sub || !payload.email) return null
    return {
      id: payload.sub,
      name: payload.name || payload.email,
      email: payload.email,
      role: payload.role === 'admin' ? 'admin' : 'user',
    }
  } catch {
    return null
  }
}

async function createDemoToken(user) {
  const header = base64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const payload = base64Url(JSON.stringify({
    sub: user.id,
    name: user.name,
    email: user.email,
    role: user.role || 'user',
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 30 * 60,
  }))
  const signature = (await sha256(`${header}.${payload}.${DEMO_TOKEN_PEPPER}`)).slice(0, 43)
  return `${header}.${payload}.${signature}`
}

export async function registerUser({ name, email, password }) {
  if (API_URL) {
    const result = await apiRequest('register', { name, email, password })
    return getApiAuthResult(result)
  }

  const normalizedEmail = email.trim().toLowerCase()
  if (DEMO_ACCOUNTS[normalizedEmail]) {
    throw new Error('This email is reserved for a demo account.')
  }

  const users = readUsers()
  if (users.some((user) => user.email.toLowerCase() === normalizedEmail)) {
    throw new Error('An account with this email already exists.')
  }
  const salt = randomString()
  const passwordHash = await sha256(`${salt}:${password}`)
  const user = { id: randomString(12), name: name.trim(), email: normalizedEmail, passwordHash, salt }
  // store users + token in localStorage for demo mode only since we don't have a backend to persist accounts
  localStorage.setItem(USERS_KEY, JSON.stringify([...users, user]))
  const publicUser = { id: user.id, name: user.name, email: user.email, role: 'user' }
  return { user: publicUser, token: await createDemoToken(publicUser) }
}

export async function loginUser({ email, password }) {
  if (API_URL) {
    const result = await apiRequest('login', { email, password })
    return getApiAuthResult(result)
  }

  const normalizedEmail = email.trim().toLowerCase()
  const demoUser = DEMO_ACCOUNTS[normalizedEmail]
  if (demoUser) return { user: demoUser, token: await createDemoToken(demoUser) }

  const user = readUsers().find((item) => item.email.toLowerCase() === normalizedEmail)
  if (user) {
    if (await sha256(`${user.salt}:${password}`) !== user.passwordHash) {
      throw new Error('Email or password is incorrect.')
    }
    const publicUser = { id: user.id, name: user.name, email: user.email, role: 'user' }
    return { user: publicUser, token: await createDemoToken(publicUser) }
  }

  throw new Error('Email or password is incorrect.')
}

export async function logoutUser(token) {
  if (API_URL) {
    await apiRequest('logout', { token }).catch(() => {})
  }
  storeToken(null)
}
