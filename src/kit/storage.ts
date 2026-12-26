/** Small per-reader preferences. Blocked storage must never break a page. */
export function readStored(key: string) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function store(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Private windows can refuse. The choice then lasts for this page only.
  }
}
