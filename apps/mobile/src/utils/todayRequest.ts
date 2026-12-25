/**
 * Lets the bottom nav's "today" tab bring an already-open lesson screen back
 * to today, when the user had moved it to another date.
 */
const listeners = new Set<() => void>();

export function requestToday(): void {
  listeners.forEach((listener) => listener());
}

export function onTodayRequested(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
