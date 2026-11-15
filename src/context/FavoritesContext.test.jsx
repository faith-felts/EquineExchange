import { describe, expect, it, vi } from 'vitest'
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

describe('FavoritesContext', () => {
  it('adds and removes favorites independently', () => {
    render(<FavoritesProvider><FavoritesProbe /></FavoritesProvider>)

    fireEvent.click(screen.getByRole('button', { name: 'Toggle Juniper' }))
    fireEvent.click(screen.getByRole('button', { name: 'Toggle Atlas' }))
    expect(screen.getByLabelText('Favorites')).toHaveTextContent('juniper,atlas')

    fireEvent.click(screen.getByRole('button', { name: 'Toggle Juniper' }))
    expect(screen.getByLabelText('Favorites')).toHaveTextContent('atlas')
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
