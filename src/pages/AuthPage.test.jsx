import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AuthProvider } from '../context/AuthContext.jsx'
import AuthPage from './AuthPage.jsx'

function renderAuth(mode = 'register') {
  return render(
    <MemoryRouter initialEntries={[mode === 'register' ? '/register' : '/login']}>
      <AuthProvider>
        <Routes>
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/account" element={<p>Account page</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )
}

describe('AuthPage', () => {
  it('rejects mismatched registration passwords', () => {
    renderAuth()
    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Morgan Rider' } })
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'rider@example.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'password123' } })
    fireEvent.change(screen.getByLabelText('Confirm password'), { target: { value: 'different123' } })
    fireEvent.click(screen.getByRole('button', { name: /Create account/ }))
    expect(screen.getByRole('alert')).toHaveTextContent('Passwords do not match.')
  })

  it('registers and redirects to the account route', async () => {
    renderAuth()
    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Morgan Rider' } })
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'rider@example.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'password123' } })
    fireEvent.change(screen.getByLabelText('Confirm password'), { target: { value: 'password123' } })
    fireEvent.click(screen.getByRole('button', { name: /Create account/ }))
    expect(await screen.findByText('Account page')).toBeInTheDocument()
  })

  it('reserves the demo admin email for the admin account', async () => {
    renderAuth()
    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Demo Admin' } })
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'admin@example.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'password123' } })
    fireEvent.change(screen.getByLabelText('Confirm password'), { target: { value: 'password123' } })
    fireEvent.click(screen.getByRole('button', { name: /Create account/ }))
    expect(await screen.findByRole('alert')).toHaveTextContent('This email is reserved for a demo account.')
  })

  it.each(['admin@example.com', 'user@example.com'])('signs in with the demo account %s using any password', async (email) => {
    renderAuth('login')
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: email } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'demo' } })
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }))
    expect(await screen.findByText('Account page')).toBeInTheDocument()
  })
})
