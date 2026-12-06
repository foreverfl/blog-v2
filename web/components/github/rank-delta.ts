/**
 * Says how a repo moved since yesterday's ranking.
 *
 * @param prevRank - yesterday's rank, or null when the repo was not ranked yesterday
 * @param rank - today's rank
 * @returns "▲2" for 5 → 3, "▼2" for 3 → 5, "NEW" for null, "" when unchanged
 */
export function rankDelta(prevRank: number | null, rank: number): string {
  if (prevRank === null) return "NEW";
  if (prevRank > rank) return `▲${prevRank - rank}`;
  if (prevRank < rank) return `▼${rank - prevRank}`;
  return "";
}
