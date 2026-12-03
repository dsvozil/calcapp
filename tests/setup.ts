import '@testing-library/jest-dom'
import { afterEach, vi } from 'vitest'

afterEach(() => {
  localStorage.clear()
  // TASK-008: persistence moved from localStorage to a cookie — clear every
  // cookie the storage layer wrote so tests do not leak state into each other.
  for (const pair of document.cookie.split(';')) {
    const name = pair.split('=')[0]?.trim()
    if (name) document.cookie = `${name}=; Path=/; Max-Age=0`
  }
  vi.restoreAllMocks()
})
