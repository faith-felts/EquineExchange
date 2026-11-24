import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { FavoritesProvider, useFavorites } from './FavoritesContext.jsx'

function FavoritesProbe() {
  const { favorites, toggleFavorite } = useFavorites()
  return (
    <div>
      <output aria-label="Favorites">{favorites.join(',')}</output>
      <button onClick={() => toggleFavorite('juniper')}>Toggle Juniper</button>
      <button onClick={() => toggleFavorite('atlas')}>Toggle Atlas</button>
    </div>
  )
}

afterEach(() => vi.restoreAllMocks())

describe('FavoritesContext', () => {
  it('persists favorites across provider remounts and removes only the selected horse', () => {
    const firstRender = render(<FavoritesProvider><FavoritesProbe /></FavoritesProvider>)

    fireEvent.click(screen.getByRole('button', { name: 'Toggle Juniper' }))
    fireEvent.click(screen.getByRole('button', { name: 'Toggle Atlas' }))
    expect(screen.getByLabelText('Favorites')).toHaveTextContent('juniper,atlas')

    firstRender.unmount()
    render(<FavoritesProvider><FavoritesProbe /></FavoritesProvider>)
    expect(screen.getByLabelText('Favorites')).toHaveTextContent('juniper,atlas')

    fireEvent.click(screen.getByRole('button', { name: 'Toggle Juniper' }))
    expect(screen.getByLabelText('Favorites')).toHaveTextContent('atlas')
  })

  it('recovers from invalid persisted data and reports the storage error', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    window.localStorage.setItem('equine-exchange:favorites:v1', '{invalid json')

    render(<FavoritesProvider><FavoritesProbe /></FavoritesProvider>)

    expect(screen.getByLabelText('Favorites')).toBeEmptyDOMElement()
    expect(errorSpy).toHaveBeenCalledWith(
      'Unable to load persisted value for "equine-exchange:favorites:v1".',
      expect.any(SyntaxError),
    )
  })

  it('throws a clear error when its hook is used without a provider', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    function InvalidConsumer() {
      useFavorites()
      return null
    }

    expect(() => render(<InvalidConsumer />)).toThrow('useFavorites must be used within FavoritesProvider')
    errorSpy.mockRestore()
  })
})
