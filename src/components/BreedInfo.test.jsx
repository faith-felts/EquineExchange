import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import BreedInfo from './BreedInfo.jsx'
import { fetchBreedSummary } from '../services/wikipedia.js'

vi.mock('../services/wikipedia.js', () => ({ fetchBreedSummary: vi.fn() }))

afterEach(() => vi.clearAllMocks())

describe('BreedInfo', () => {
  it('shows loading then the summary and source link', async () => {
    let resolveSummary
    fetchBreedSummary.mockReturnValue(new Promise((resolve) => { resolveSummary = resolve }))
    render(<BreedInfo breed="Morgan" />)

    expect(screen.getByText('Loading breed information…')).toBeInTheDocument()
    resolveSummary({
      title: 'Morgan horse',
      extract: 'A historic American breed.',
      thumbnail: 'https://example.test/morgan.jpg',
      pageUrl: 'https://en.wikipedia.org/wiki/Morgan_horse',
    })

    expect(await screen.findByText('A historic American breed.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Read more on Wikipedia ↗' })).toHaveAttribute('href', 'https://en.wikipedia.org/wiki/Morgan_horse')
    expect(screen.getByAltText('')).toHaveAttribute('src', 'https://example.test/morgan.jpg')
  })

  it('shows a missing-article message when the service returns null', async () => {
    fetchBreedSummary.mockResolvedValue(null)
    render(<BreedInfo breed="Unknown" />)
    expect(await screen.findByText('No breed summary is available right now.')).toBeInTheDocument()
  })

  it('shows an error message when the service rejects', async () => {
    fetchBreedSummary.mockRejectedValue(new Error('Network unavailable'))
    render(<BreedInfo breed="Morgan" />)
    await waitFor(() => expect(screen.getByText('Breed information could not be loaded. Please try again later.')).toBeInTheDocument())
  })
})
