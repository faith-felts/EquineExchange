import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Auctions from './Auctions.jsx'
import { AuctionProvider } from '../context/AuctionContext.jsx'
import { FavoritesProvider } from '../context/FavoritesContext.jsx'

function renderAuctions() {
  return render(<MemoryRouter><AuctionProvider><FavoritesProvider><Auctions /></FavoritesProvider></AuctionProvider></MemoryRouter>)
}

describe('Auctions', () => {
  it('shows marketplace listings and filters by search text', () => {
    renderAuctions()
    expect(screen.getByRole('heading', { name: '4 horses to meet' })).toBeInTheDocument()
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search horses' }), { target: { value: '  bEnD  ' } })
    expect(screen.getByRole('heading', { name: '1 horse to meet' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Juniper' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Atlas' })).not.toBeInTheDocument()
  })

  it('combines breed and discipline filters', () => {
    renderAuctions()
    fireEvent.change(screen.getByLabelText('Filter by breed'), { target: { value: 'Morgan' } })
    fireEvent.change(screen.getByLabelText('Filter by discipline'), { target: { value: 'Dressage' } })

    expect(screen.getByRole('heading', { name: '1 horse to meet' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Copper' })).toBeInTheDocument()
  })

  it('sorts listings by current bid in either direction', () => {
    renderAuctions()
    const sort = screen.getByLabelText('Sort listings')
    const listingNames = () => screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)

    fireEvent.change(sort, { target: { value: 'Bid: low to high' } })
    expect(listingNames()).toEqual(['Copper', 'Maple', 'Juniper', 'Atlas'])

    fireEvent.change(sort, { target: { value: 'Bid: high to low' } })
    expect(listingNames()).toEqual(['Atlas', 'Juniper', 'Maple', 'Copper'])
  })

  it('shows an empty state and clears search and filters', () => {
    renderAuctions()
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search horses' }), { target: { value: 'unlisted breed' } })
    expect(screen.getByRole('heading', { name: 'No horses found just yet.' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '0 horses to meet' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
    expect(screen.getByRole('heading', { name: '4 horses to meet' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Juniper' })).toBeInTheDocument()
  })
})
