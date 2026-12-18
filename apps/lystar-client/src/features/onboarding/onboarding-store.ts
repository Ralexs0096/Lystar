import { create } from 'zustand';

import { createServices, getDb } from '../../db';
import type { CompleteOnboardingInput } from '../../db/services';

/**
 * Client-side mirror of the onboarding flag, so the route guards in
 * `app/_layout.tsx` flip without remounting the navigator.
 *
 * `completed` is tri-state on purpose: `null` while the value has not been
 * read from the database yet (on web, expo-sqlite's worker is still
 * loading), `false` when the `app_settings` row is absent, `true` once
 * onboarding has completed. The layout renders a neutral placeholder — not
 * the Stack — while the value is `null`, so no wrong screen can flash.
 */
interface OnboardingState {
  completed: boolean | null;
  /** Display name of the local user once read; `null` while unresolved. */
  userName: string | null;

  /**
   * Reads the flag and the user name from the local database. Synchronous
   * and deliberately throwing: on web, `getDb()` throws until the
   * SQLite worker has loaded, so callers wrap it in retry logic (see
   * `use-onboarding-status.ts`). Idempotent — a second call re-reads the
   * same rows.
   */
  hydrate: () => void;

  /**
   * Runs the onboarding service transaction and, only after it commits,
   * flips the in-memory flag so the layout guard redirects to `/`.
   * Throws when the input is invalid or the transaction fails; on failure
   * the store stays untouched and the user remains on the onboarding route.
   */
  completeOnboarding: (input: CompleteOnboardingInput) => void;
}

export const useOnboardingStore = create<OnboardingState>((set) => ({
  completed: null,
  userName: null,

  hydrate: () => {
    const { onboarding } = createServices(getDb());
    const profile = onboarding.getOnboardingProfile();
    set({ completed: profile.completed, userName: profile.userName ?? null });
  },

  completeOnboarding: (input) => {
    const { onboarding } = createServices(getDb());
    const { user } = onboarding.completeOnboarding(input);
    set({ completed: true, userName: user.name });
  },
}));
