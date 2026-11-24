import { useEffect, useState } from 'react';

/**
 * Debounces a search string, triggering only when empty or at least `minLength` characters.
 */
export function useDebouncedSearch(value: string, minLength = 3, delayMs = 300): string {
  const [debounced, setDebounced] = useState('');

  useEffect(() => {
    const trimmed = value.trim();
    if (trimmed.length > 0 && trimmed.length < minLength) {
      return;
    }
    const timer = setTimeout(() => {
      setDebounced(trimmed);
    }, delayMs);
    return () => clearTimeout(timer);
  }, [value, minLength, delayMs]);

  return debounced;
}
