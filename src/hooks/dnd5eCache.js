// Shared cache for dnd5eapi data: each key loads once per page load and every caller shares the result.
// In-flight requests are shared too, so components mounting together make one request between them.
// A result that fails isUsable (empty list / null) isn't kept, so the next caller tries again.
const pending = {}   // key -> promise
const resolved = {}  // key -> value, so a remount renders cached data on its first paint

export function cached(key, load, isUsable) {
  if (!pending[key]) {
    pending[key] = load().then((value) => {
      if (isUsable(value)) resolved[key] = value
      else delete pending[key]
      return value
    })
  }
  return pending[key]
}

export const cachedValue = (key) => resolved[key]

export const hasItems = (list) => Array.isArray(list) && list.length > 0

// For tests: forget everything so each test starts from an empty cache
export function resetDnd5eCache() {
  Object.keys(pending).forEach((k) => delete pending[k])
  Object.keys(resolved).forEach((k) => delete resolved[k])
}
