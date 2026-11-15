import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import HorseCard from '../components/HorseCard.jsx'
import { AuctionProvider } from '../context/AuctionContext.jsx'
import { FavoritesProvider } from '../context/FavoritesContext.jsx'
import { initialHorses } from '../data/horses.js'
import BuyerAccount from './BuyerAccount.jsx'

function BuyerAccountContent() {
  return (
    <>
      <HorseCard horse={initialHorses[0]} />
      <BuyerAccount />
    </>
  )
}

function renderBuyerAccount() {
  return render(
    <MemoryRouter>
      <AuctionProvider>
        <FavoritesProvider><BuyerAccountContent /></FavoritesProvider>
      </AuctionProvider>
    </MemoryRouter>,
  )
}

describe('BuyerAccount', () => {
  it('shows an empty shortlist with a link to browse horses', () => {
    renderBuyerAccount()
    expect(screen.getByRole('heading', { name: 'Your shortlist starts here.' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Browse horses/ })).toHaveAttribute('href', '/auctions')
  })

  it('shows a horse after it is saved from a listing card', () => {
    renderBuyerAccount()
    fireEvent.click(screen.getByRole('button', { name: 'Save Juniper' }))

    expect(screen.getByRole('heading', { name: /Saved horses/ })).toHaveTextContent('1')
    expect(screen.getAllByRole('heading', { name: 'Juniper' })).toHaveLength(2)
    expect(screen.queryByRole('heading', { name: 'Your shortlist starts here.' })).not.toBeInTheDocument()
  })
})
