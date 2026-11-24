import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { AuctionProvider, useAuctions } from './AuctionContext.jsx'

function AuctionProbe() {
  const { horses, placeBid, addHorse } = useAuctions()
  const [addedHorse, setAddedHorse] = useState(null)
  const juniper = horses.find((horse) => horse.id === 'juniper')
  return (
    <div>
      <output aria-label="Horse count">{horses.length}</output>
      <output aria-label="Juniper current bid">{juniper.currentBid}</output>
      <output aria-label="Juniper bid count">{juniper.bids.length}</output>
      <output aria-label="Added listing">{addedHorse && `${addedHorse.id}|${addedHorse.currentBid}|${addedHorse.startingBid}|${addedHorse.endsAt}|${addedHorse.status}|${addedHorse.seller}`}</output>
      <button onClick={() => placeBid('juniper', 'You', 9300)}>Place bid</button>
      <button onClick={() => placeBid('unknown', 'You', 100)}>Bid on missing horse</button>
      <button onClick={() => setAddedHorse(addHorse({
        name: 'Clover',
        breed: 'Morgan',
        age: 5,
        location: 'Bend, Oregon',
        discipline: 'Trail',
        description: 'A calm trail partner.',
        image: 'https://example.test/clover.jpg',
        imageAlt: 'Clover in a field',
        startingBid: '2500',
      }))}>Add horse</button>
    </div>
  )
}

describe('AuctionContext', () => {
  it('updates only the selected horse when a bid is placed', () => {
    render(<AuctionProvider><AuctionProbe /></AuctionProvider>)

    fireEvent.click(screen.getByRole('button', { name: 'Place bid' }))
    expect(screen.getByLabelText('Juniper current bid')).toHaveTextContent('9300')
    expect(screen.getByLabelText('Juniper bid count')).toHaveTextContent('3')
    expect(screen.getByLabelText('Horse count')).toHaveTextContent('4')

    fireEvent.click(screen.getByRole('button', { name: 'Bid on missing horse' }))
    expect(screen.getByLabelText('Juniper current bid')).toHaveTextContent('9300')
    expect(screen.getByLabelText('Juniper bid count')).toHaveTextContent('3')
  })

  it('persists listings and bids with numeric values and demo defaults', () => {
    const firstRender = render(<AuctionProvider><AuctionProbe /></AuctionProvider>)

    fireEvent.click(screen.getByRole('button', { name: 'Add horse' }))
    expect(screen.getByLabelText('Horse count')).toHaveTextContent('5')
    expect(screen.getByLabelText('Added listing')).toHaveTextContent(/^clover-\d+\|2500\|2500\|2026-12-15T18:00:00\|Active\|Your stable$/)

    fireEvent.click(screen.getByRole('button', { name: 'Place bid' }))
    firstRender.unmount()
    render(<AuctionProvider><AuctionProbe /></AuctionProvider>)

    expect(screen.getByLabelText('Horse count')).toHaveTextContent('5')
    expect(screen.getByLabelText('Juniper current bid')).toHaveTextContent('9300')
    expect(screen.getByLabelText('Juniper bid count')).toHaveTextContent('3')
  })

  it('throws a clear error when its hook is used without a provider', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    function InvalidConsumer() {
      useAuctions()
      return null
    }

    expect(() => render(<InvalidConsumer />)).toThrow('useAuctions must be used within AuctionProvider')
    errorSpy.mockRestore()
  })
})
