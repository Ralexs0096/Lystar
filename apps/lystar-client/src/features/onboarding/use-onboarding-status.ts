import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

import { useOnboardingStore } from './onboarding-store';

/** First web retry delay; doubles on every failure up to the max below. */
const WEB_RETRY_INITIAL_DELAY_MS = 25;
const WEB_RETRY_MAX_DELAY_MS = 500;
/** Bail out (with a console error) after this many failed attempts. */
const WEB_RETRY_MAX_ATTEMPTS = 25;

/** Set once hydration has succeeded, so extra subscribers never re-read. */
let hydrated = false;

function tryHydrate(): boolean {
  if (hydrated) {
    return true;
  }
  try {
    useOnboardingStore.getState().hydrate();
    hydrated = true;
    return true;
  } catch {
    return false;
  }
}

/**
 * Resolves the onboarding flag in a platform-safe way and returns it
 * (`boolean | null`; `null` means still unresolved).
 *
 * Native: the root layout's eager database open (see `app/_layout.tsx`)
 * has already run by the time this component's first state initializer
 * executes, so the flag is resolved synchronously during that same render
 * pass — before React commits and before any screen could flash.
 *
 * Web: expo-sqlite's sync API throws until its SQLite worker has loaded,
 * so the read is attempted in an effect and retried with backoff until the
 * database is usable. Until then the layout renders a neutral placeholder
 * instead of the navigator.
 */
export function useOnboardingStatus(): boolean | null {
  // The lazy initializer is the point, not the state value: it runs exactly
  // once, synchronously, during the first render of the subscribing layout.
  useState(() => {
    if (Platform.OS !== 'web') {
      tryHydrate();
    }
  });

  const completed = useOnboardingStore((state) => state.completed);

  useEffect(() => {
    if (Platform.OS !== 'web' || hydrated) {
      return;
    }

    let cancelled = false;
    let attempts = 0;
    let delay = WEB_RETRY_INITIAL_DELAY_MS;

    const attempt = () => {
      if (cancelled) {
        return;
      }
      if (tryHydrate()) {
        return;
      }
      attempts += 1;
      if (attempts >= WEB_RETRY_MAX_ATTEMPTS) {
        console.error(
          'Could not resolve the onboarding flag: the local database never became available',
        );
        return;
      }
      setTimeout(attempt, delay);
      delay = Math.min(delay * 2, WEB_RETRY_MAX_DELAY_MS);
    };

    attempt();

    return () => {
      cancelled = true;
    };
  }, []);

  return completed;
}
