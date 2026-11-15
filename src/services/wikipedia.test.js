import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchBreedSummary } from './wikipedia.js'

afterEach(() => vi.unstubAllGlobals())

describe('fetchBreedSummary', () => {
  it('uses the Morgan horse article instead of the Morgan disambiguation page', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        title: 'Morgan horse',
        extract: 'The Morgan horse is one of the earliest horse breeds developed in the United States.',
        content_urls: { desktop: { page: 'https://en.wikipedia.org/wiki/Morgan_horse' } },
      }),
    })
    vi.stubGlobal('fetch', fetchMock)

    const result = await fetchBreedSummary('Morgan')

    expect(fetchMock).toHaveBeenCalledWith(
      'https://en.wikipedia.org/api/rest_v1/page/summary/Morgan_horse',
      { signal: undefined },
    )
    expect(result.title).toBe('Morgan horse')
    expect(result.extract).toContain('earliest horse breeds')
    expect(result.pageUrl).toBe('https://en.wikipedia.org/wiki/Morgan_horse')
  })

  it('encodes a trimmed breed title and preserves the abort signal', async () => {
    const controller = new AbortController()
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ title: 'Paint & Pony', extract: 'A breed.' }),
    })
    vi.stubGlobal('fetch', fetchMock)

    const result = await fetchBreedSummary('  Paint & Pony  ', controller.signal)

    expect(fetchMock).toHaveBeenCalledWith(
      'https://en.wikipedia.org/api/rest_v1/page/summary/Paint_%26_Pony',
      { signal: controller.signal },
    )
    expect(result).toEqual({ title: 'Paint & Pony', extract: 'A breed.', thumbnail: undefined, pageUrl: undefined })
  })

  it('returns null when the article does not exist', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 404 }))
    await expect(fetchBreedSummary('Unknown breed')).resolves.toBeNull()
  })

  it('reports other HTTP failures', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 503 }))
    await expect(fetchBreedSummary('Morgan')).rejects.toThrow('Breed information is unavailable (HTTP 503).')
  })
})
