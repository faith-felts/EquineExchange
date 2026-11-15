import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AuctionProvider } from '../context/AuctionContext.jsx'
import SellerDashboard from './SellerDashboard.jsx'

function renderSellerDashboard() {
  return render(
    <MemoryRouter>
      <AuctionProvider><SellerDashboard /></AuctionProvider>
    </MemoryRouter>,
  )
}

describe('SellerDashboard', () => {
  it('publishes a listing, applies optional defaults, and resets the form', () => {
    renderSellerDashboard()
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
  })

  it('shows the empty listings prompt before a seller adds a horse', () => {
    renderSellerDashboard()
    expect(screen.getByRole('heading', { name: 'A fresh start.' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Your listings/ })).toHaveTextContent('0')
  })
})
