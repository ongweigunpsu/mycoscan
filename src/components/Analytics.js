'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/**
 * Fires one request to /api/track per page view.
 *
 * `newSession` is true only for the first page of a browsing session, so
 * the totals can separate "pages looked at" from "people who turned up".
 * sessionStorage is cleared when the tab closes, which is the behaviour
 * we want and is not a persistent identifier.
 *
 * Nothing here blocks rendering and every failure is swallowed.
 */
export default function Analytics() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let newSession = true;
    try {
      newSession = !window.sessionStorage.getItem('mycoscan_seen');
      if (newSession) window.sessionStorage.setItem('mycoscan_seen', '1');
    } catch {
      // Private mode or storage disabled: treat as a new session.
    }

    const payload = JSON.stringify({
      path: pathname || '/',
      referrer: document.referrer || '',
      newSession,
    });

    fetch('/api/track', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: payload,
      keepalive: true,
    }).catch(() => {});
  }, [pathname]);

  return null;
}
