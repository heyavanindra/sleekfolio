/**
 * Single switch for the temporary winter look (Liquid Glass, frost, snowfall,
 * and navbar Santa hat).
 *
 * Set `enabled` to `false` to restore the site to its pre-snow appearance.
 */
export const seasonalConfig = {
  enabled: true,
} as const;

export function isWinterSeasonActive(): boolean {
  return seasonalConfig.enabled;
}
