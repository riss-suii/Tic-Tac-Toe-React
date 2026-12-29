export function attempt(action, fallback) {
  try {
    return action()
  } catch {
    return fallback
  }
}

/** Reads a JSON value from sessionStorage; null if it is missing, invalid or blocked. */
export function readStored(key) {
  return attempt(() => JSON.parse(sessionStorage.getItem(key)), null)
}

export async function attemptAsync(action, fallback) {
  try {
    return await action()
  } catch {
    return fallback
  }
}
