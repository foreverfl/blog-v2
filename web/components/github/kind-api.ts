/**
 * Builds the path that changes one repo's kind.
 *
 * @param fullName - "kubernetes/kubernetes"
 * @returns "/github/repos/kubernetes/kubernetes/kind"
 */
export function repoKindUrl(fullName: string): string {
  return `/github/repos/${fullName}/kind`;
}

/**
 * Builds the path that adds a kind or changes its description.
 *
 * @param name - "game"
 * @returns "/github/kinds/game"
 */
export function kindUrl(name: string): string {
  return `/github/kinds/${name}`;
}
