import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import HorseDetails from './HorseDetails.jsx'
import { AuctionProvider } from '../context/AuctionContext.jsx'
import { FavoritesProvider } from '../context/FavoritesContext.jsx'

afterEach(() => vi.unstubAllGlobals())

function renderDetails(path = '/horses/juniper') {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: true,
    json: async () => ({ title: 'Quarter Horse', extract: 'Breed background.' }),
  }))
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuctionProvider>
        <FavoritesProvider>
          <Routes><Route path="/horses/:horseId" element={<HorseDetails />} /></Routes>
        </FavoritesProvider>
      </AuctionProvider>
    </MemoryRouter>,
  )
}

describe('HorseDetails', () => {
  it('accepts a valid bid in $100 increments and updates the listing', () => {
    const { container } = renderDetails()
    fireEvent.change(screen.getByLabelText(/Your bid/), { target: { value: '9300' } })
    fireEvent.click(screen.getByRole('button', { name: /Place a bid/ }))
    expect(screen.getByText('Your bid has been added. Good luck!')).toBeInTheDocument()
    expect(container.querySelector('.current-bid')).toHaveTextContent('$9,300')
    expect(screen.getByText('You')).toBeInTheDocument()
  })

  it.each(['9200', '9250', '9300.50'])('rejects invalid bid amount %s without changing the current bid', (amount) => {
    const { container } = renderDetails()
    fireEvent.change(screen.getByLabelText(/Your bid/), { target: { value: amount } })
    fireEvent.submit(screen.getByLabelText(/Your bid/).closest('form'))

    expect(screen.getByRole('status')).toHaveTextContent('Enter a bid in $100 increments, starting at $9,300.')
    expect(container.querySelector('.current-bid')).toHaveTextContent('$9,200')
    expect(screen.queryByText('You')).not.toBeInTheDocument()
  })

  it('displays the not-found page for an unknown listing id', () => {
    renderDetails('/horses/not-a-listing')
    expect(screen.getByRole('heading', { name: 'We can’t find that page.' })).toBeInTheDocument()
  })
})
