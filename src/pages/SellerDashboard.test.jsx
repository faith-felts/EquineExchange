import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuctionProvider } from '../context/AuctionContext.jsx'
import { AuthProvider, useAuth } from '../context/AuthContext.jsx'
import { useState } from 'react'
import SellerDashboard from './SellerDashboard.jsx'

function SignInGate({ email, children }) {
  const { login } = useAuth()
  const [signedIn, setSignedIn] = useState(false)

  if (!signedIn) {
    return <button onClick={async () => {
      await login({ email, password: 'any-password' })
      setSignedIn(true)
    }}>Open seller dashboard</button>
  }

  return children
}

async function renderSellerDashboard(email = 'user@example.com') {
  const result = render(
    <MemoryRouter>
      <AuthProvider>
        <AuctionProvider>
          <SignInGate email={email}><SellerDashboard /></SignInGate>
        </AuctionProvider>
      </AuthProvider>
    </MemoryRouter>,
  )
  fireEvent.click(screen.getByRole('button', { name: 'Open seller dashboard' }))
  await screen.findByRole('heading', { name: /Your listings|All listings/ })
  return result
}

describe('SellerDashboard', () => {
  it('publishes and removes the current user’s listing', async () => {
    await renderSellerDashboard()
    fireEvent.change(screen.getByLabelText('Horse’s name'), { target: { value: 'Clover' } })
    fireEvent.change(screen.getByLabelText('Breed'), { target: { value: 'Morgan' } })
    fireEvent.change(screen.getByLabelText('Age'), { target: { value: '5' } })
    fireEvent.change(screen.getByLabelText('Location'), { target: { value: 'Bend, Oregon' } })
    fireEvent.change(screen.getByLabelText('Discipline'), { target: { value: 'Trail' } })
    fireEvent.change(screen.getByLabelText('Starting bid (USD)'), { target: { value: '2500' } })
    fireEvent.change(screen.getByLabelText('Tell us about your horse'), { target: { value: 'A calm trail partner.' } })
    fireEvent.click(screen.getByRole('button', { name: /Publish listing/ }))

    expect(screen.getByRole('status')).toHaveTextContent('Clover is now listed in the marketplace.')
    expect(screen.getByRole('link', { name: 'Clover' })).toHaveAttribute('href', expect.stringMatching(/^\/horses\/clover-\d+$/))
    expect(screen.getByAltText('Clover, listed horse')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Your listings/ })).toHaveTextContent('1')
    expect(screen.getByLabelText('Horse’s name')).toHaveValue('')

    fireEvent.click(screen.getByRole('button', { name: 'Remove Clover listing' }))
    expect(await screen.findByText('Clover was removed from the marketplace.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Your listings/ })).toHaveTextContent('0')
    expect(screen.queryByRole('link', { name: 'Clover' })).not.toBeInTheDocument()
  })

  it('shows the empty listings prompt before a seller adds a horse', async () => {
    await renderSellerDashboard()
    expect(screen.getByRole('heading', { name: 'A fresh start.' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Your listings/ })).toHaveTextContent('0')
    expect(screen.queryByRole('searchbox', { name: 'Search all listings' })).not.toBeInTheDocument()
  })

  it('lets admins remove listings from other sellers', async () => {
    await renderSellerDashboard('admin@example.com')

    expect(screen.getByRole('heading', { name: /All listings/ })).toHaveTextContent('4')
    expect(screen.getByRole('searchbox', { name: 'Search all listings' })).toBeInTheDocument()
    expect(screen.getByText('Listed by Pine Hollow Horses')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Remove Juniper listing' }))

    expect(await screen.findByText('Juniper was removed from the marketplace.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /All listings/ })).toHaveTextContent('3')
    expect(screen.queryByRole('link', { name: 'Juniper' })).not.toBeInTheDocument()
  })

  it('filters admin listings by horse details or seller and can clear an empty search', async () => {
    await renderSellerDashboard('admin@example.com')
    const search = screen.getByRole('searchbox', { name: 'Search all listings' })

    fireEvent.change(search, { target: { value: 'quarter horse' } })
    expect(screen.getByRole('heading', { name: /All listings/ })).toHaveTextContent('1')
    expect(screen.getByRole('link', { name: 'Juniper' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Atlas' })).not.toBeInTheDocument()

    fireEvent.change(search, { target: { value: 'Pine Hollow Horses' } })
    expect(screen.getByRole('link', { name: 'Juniper' })).toBeInTheDocument()

    fireEvent.change(search, { target: { value: 'no matching horse' } })
    expect(screen.getByRole('heading', { name: 'No matching listings.' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }))
    expect(screen.getByRole('heading', { name: /All listings/ })).toHaveTextContent('4')
  })
})
