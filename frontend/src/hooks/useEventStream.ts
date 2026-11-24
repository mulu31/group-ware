import { useEffect } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4001/api/v1';

export function useEventStream(enabled: boolean, onEvent: (eventName: string, data: unknown) => void) {
  useEffect(() => {
    if (!enabled || typeof EventSource === 'undefined') {
      return;
    }

    const source = new EventSource(`${API_BASE_URL}/events/stream`, {
      withCredentials: true,
    });

    source.addEventListener('connected', (evt) => {
      try {
        onEvent('connected', JSON.parse((evt as MessageEvent).data));
      } catch {
        onEvent('connected', null);
      }
    });

    source.addEventListener('notification', (evt) => {
      try {
        onEvent('notification', JSON.parse((evt as MessageEvent).data));
      } catch {
        onEvent('notification', null);
      }
    });

    return () => {
      source.close();
    };
  }, [enabled, onEvent]);
}
