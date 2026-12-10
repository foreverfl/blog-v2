/**
 * Accepts the same kind names the api's check_kind_name does: lowercase letters, digits and '-'.
 *
 * @param text - "game"
 * @returns true for "game" or "data-db"; false for "", "Game" or "data db"
 */
export function isKindName(text: string): boolean {
  return /^[a-z0-9-]+$/.test(text);
}
