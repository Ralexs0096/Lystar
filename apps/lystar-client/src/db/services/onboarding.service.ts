import type { Db } from '../client';
import { nowIso } from '../ids';
import { createAppSettingsRepository } from '../repositories/app-settings.repository';
import { createUsersRepository } from '../repositories/users.repository';
import type { User } from '../schema';

/**
 * `app_settings` key that marks first-run onboarding as complete. The value
 * is the ISO-8601 UTC completion timestamp. Installs that predate migration
 * v4 have no row yet and see the onboarding flow exactly once.
 */
export const ONBOARDING_COMPLETED_KEY = 'onboarding_completed';

/** Trimmed display-name length accepted by `completeOnboarding`. */
export const ONBOARDING_NAME_MAX_LENGTH = 40;

const HEX_COLOR_PATTERN = /^#[0-9a-f]{6}$/i;

export interface CompleteOnboardingInput {
  name: string;
  /** Curated preset hex color chosen from the onboarding palette. */
  favoriteColor: string;
}

/** The profile bits the onboarding gate and the greeting need. */
export interface OnboardingProfile {
  completed: boolean;
  userName: string | undefined;
}

export interface CompleteOnboardingResult {
  user: User;
  /** ISO-8601 UTC timestamp persisted as the flag value. */
  completedAt: string;
}

/**
 * First-run onboarding. `completeOnboarding` renames the seeded local user,
 * stores their favorite color, and writes the completion flag — all in one
 * atomic transaction, so a crash mid-flow leaves no half-personalized
 * install. It never inserts a second user: `seed.ts` owns user creation.
 */
export function createOnboardingService(db: Db) {
  const users = createUsersRepository(db);
  const appSettings = createAppSettingsRepository(db);

  return {
    getOnboardingProfile(): OnboardingProfile {
      return {
        completed:
          appSettings.getSetting(ONBOARDING_COMPLETED_KEY) !== undefined,
        userName: users.getPrimaryUser()?.name,
      };
    },

    completeOnboarding(
      input: CompleteOnboardingInput,
    ): CompleteOnboardingResult {
      const name = input.name.trim();
      if (!name) {
        throw new Error('User name is required');
      }
      if (name.length > ONBOARDING_NAME_MAX_LENGTH) {
        throw new Error(
          `User name must be at most ${ONBOARDING_NAME_MAX_LENGTH} characters`,
        );
      }
      if (!HEX_COLOR_PATTERN.test(input.favoriteColor)) {
        throw new Error('Favorite color must be a #rrggbb hex value');
      }

      return db.transaction(() => {
        const user = users.getPrimaryUser();
        if (!user) {
          throw new Error(
            'No local user found; the seed data is missing or corrupted',
          );
        }

        const updated = users.updateUser(user.id, {
          name,
          favoriteColor: input.favoriteColor,
        });
        if (!updated) {
          throw new Error(`User not found: ${user.id}`);
        }

        const completedAt = nowIso();
        appSettings.upsertSetting(ONBOARDING_COMPLETED_KEY, completedAt);

        return { user: updated, completedAt };
      });
    },
  };
}

export type OnboardingService = ReturnType<typeof createOnboardingService>;
