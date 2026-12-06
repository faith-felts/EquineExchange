import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { AuthProvider, useAuth } from './AuthContext.jsx'

function Harness() {
  const { isAuthenticated, user, register, login, logout } = useAuth()
  const [error, setError] = useState('')

  async function attemptLogin() {
    try {
      await login({ email: 'rider@example.com', password: 'wrong-password' })
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <div>
      <span>{isAuthenticated ? user.email : 'signed out'}</span>
      <span>{user?.role || 'no role'}</span>
      {error && <p role="alert">{error}</p>}
      <button onClick={() => register({ name: 'Morgan Rider', email: 'rider@example.com', password: 'password123' })}>register</button>
      <button onClick={attemptLogin}>login</button>
      <button onClick={() => login({ email: 'admin@example.com', password: 'any-password' })}>login as admin</button>
      <button onClick={logout}>logout</button>
    </div>
  )
}

describe('AuthContext', () => {
  it('registers, restores demo authentication state, and logs out', async () => {
    render(<MemoryRouter><AuthProvider><Harness /></AuthProvider></MemoryRouter>)
    expect(screen.getByText('signed out')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'register' }))
    expect(await screen.findByText('rider@example.com')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'logout' }))
    expect(await screen.findByText('signed out')).toBeInTheDocument()
  })

  it('rejects an incorrect demo password', async () => {
    window.localStorage.setItem('equine-exchange:auth-users:v1', '[]')
    render(<MemoryRouter><AuthProvider><Harness /></AuthProvider></MemoryRouter>)
    fireEvent.click(screen.getByRole('button', { name: 'login' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Email or password is incorrect.')
  })

  it('assigns the admin role to the admin demo account', async () => {
    render(<MemoryRouter><AuthProvider><Harness /></AuthProvider></MemoryRouter>)
    fireEvent.click(screen.getByRole('button', { name: 'login as admin' }))
    expect(await screen.findByText('admin')).toBeInTheDocument()
  })
})
