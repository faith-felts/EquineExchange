import { afterEach, describe, expect, it, vi } from 'vitest'

afterEach(() => {
  vi.resetModules()
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

async function loadAuthWithApi() {
  vi.stubEnv('VITE_AUTH_API_URL', 'https://auth.example.test/')
  vi.resetModules()
  return import('./auth.js')
}

describe('auth API integration', () => {
  it('sends credentials and CSRF token, and normalizes the authenticated user', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        user: { id: 'user-42', name: 'Morgan Rider', email: 'rider@example.com', role: 'admin' },
        token: 'server-issued-token',
      }),
    })
    vi.stubGlobal('fetch', fetchMock)
    const { loginUser } = await loadAuthWithApi()

    await expect(loginUser({ email: 'rider@example.com', password: 'secret123' })).resolves.toEqual({
      user: { id: 'user-42', name: 'Morgan Rider', email: 'rider@example.com', role: 'admin' },
      token: 'server-issued-token',
    })
    expect(fetchMock).toHaveBeenCalledWith('https://auth.example.test/auth/login', expect.objectContaining({
      method: 'POST',
      credentials: 'include',
      headers: expect.objectContaining({
        'Content-Type': 'application/json',
        'X-CSRF-Token': expect.any(String),
      }),
      body: JSON.stringify({ email: 'rider@example.com', password: 'secret123' }),
    }))
  })

  it('surfaces API errors and rejects incomplete success responses', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Invalid credentials.' }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ user: { id: 'user-42', email: 'rider@example.com' } }),
      })
    vi.stubGlobal('fetch', fetchMock)
    const { loginUser } = await loadAuthWithApi()

    await expect(loginUser({ email: 'rider@example.com', password: 'wrong' })).rejects.toThrow('Invalid credentials.')
    await expect(loginUser({ email: 'rider@example.com', password: 'secret123' })).rejects.toThrow('Authentication response was incomplete.')
  })
})
