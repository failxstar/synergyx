import { useState, useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/**
 * Shortens a long list on phones. Items past `limit` stay in the page (desktop, search
 * engines and visitors without JavaScript see them) until the button reveals them.
 */
export function useShowAll(limit = 4) {
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
  const [showAll, setShowAll] = useState(false);
  return {
    showAll,
    toggle: () => setShowAll((value) => !value),
    itemClass: (index: number) => (ready && !showAll && index >= limit ? 'max-md:hidden' : ''),
  };
}
