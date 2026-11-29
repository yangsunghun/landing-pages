const listeners = new Set()

export function requestGlobeFocus(target) {
  listeners.forEach((listener) => listener(target))
}

export function subscribeGlobeFocus(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
