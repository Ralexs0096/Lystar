/** A curated swatch in the onboarding color palette. */
export interface OnboardingColor {
  /** Stored verbatim as `users.favorite_color` (#rrggbb hex). */
  hex: string;
  /** Spanish display name, used for accessibility labels. */
  name: string;
}

/**
 * Preset palette offered on the onboarding screen. Hex values so the
 * settings app (next up) can consume `favorite_color` directly as a color;
 * the market-category hues echo `seed.ts` so the app feels coherent.
 */
export const ONBOARDING_COLORS: OnboardingColor[] = [
  { hex: '#004ac6', name: 'Azul LyStar' },
  { hex: '#3b82f6', name: 'Azul brillante' },
  { hex: '#06b6d4', name: 'Cian' },
  { hex: '#30a46c', name: 'Verde' },
  { hex: '#f5a623', name: 'Ámbar' },
  { hex: '#e5484d', name: 'Rojo' },
  { hex: '#ec4899', name: 'Rosa' },
  { hex: '#8b5cf6', name: 'Violeta' },
  { hex: '#6366f1', name: 'Índigo' },
  { hex: '#334155', name: 'Pizarra' },
];
