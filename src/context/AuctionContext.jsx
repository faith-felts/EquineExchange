import { createContext, useContext } from 'react'
import { initialHorses } from '../data/horses.js'
import usePersistentState from '../hooks/usePersistentState.js'

const AuctionContext = createContext(null)

function isHorseList(value) {
  return Array.isArray(value) && value.every((horse) => (
    horse !== null
    && typeof horse === 'object'
    && ['id', 'name', 'breed', 'location', 'discipline', 'description', 'image', 'imageAlt', 'endsAt', 'status', 'seller']
      .every((key) => typeof horse[key] === 'string')
    && ['age', 'currentBid', 'startingBid'].every((key) => typeof horse[key] === 'number')
    && Array.isArray(horse.bids)
    && horse.bids.every((bid) => (
      bid !== null
      && typeof bid.name === 'string'
      && typeof bid.amount === 'number'
      && typeof bid.time === 'string'
    ))
  ))
}

export function AuctionProvider({ children }) {
  const [horses, setHorses] = usePersistentState('equine-exchange:horses:v1', initialHorses, isHorseList)

  function placeBid(horseId, bidder, amount) {
    setHorses((current) => current.map((horse) => horse.id === horseId
      ? { ...horse, currentBid: amount, bids: [{ name: bidder, amount, time: 'Just now' }, ...horse.bids] }
      : horse))
  }

  function addHorse(details) {
    const horse = {
      ...details,
      id: `${details.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`,
      currentBid: Number(details.startingBid),
      startingBid: Number(details.startingBid),
      bids: [],
      endsAt: details.endsAt || '2026-12-15T18:00:00',
      status: 'Active',
      seller: 'Your stable',
    }
    setHorses((current) => [horse, ...current])
    return horse
  }

  return <AuctionContext.Provider value={{ horses, placeBid, addHorse }}>{children}</AuctionContext.Provider>
}

export function useAuctions() {
  const value = useContext(AuctionContext)
  if (!value) throw new Error('useAuctions must be used within AuctionProvider')
  return value
}
