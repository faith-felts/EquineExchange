import { useEffect, useState } from 'react'

export default function usePersistentState(key, initialValue, isValid = () => true) {
  const [value, setValue] = useState(() => {
    try {
      const storedValue = window.localStorage.getItem(key)
      if (storedValue === null) return initialValue

      const parsedValue = JSON.parse(storedValue)
      if (isValid(parsedValue)) return parsedValue
      throw new TypeError(`Stored value for "${key}" has an invalid shape.`)
    } catch (error) {
      console.error(`Unable to load persisted value for "${key}".`, error)
      return initialValue
    }
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch (error) {
      console.error(`Unable to save persisted value for "${key}".`, error)
    }
  }, [key, value])

  return [value, setValue]
}
