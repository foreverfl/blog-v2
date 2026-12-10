/**
 * Builds the path that changes one repo's kind.
 *
 * @param fullName - "kubernetes/kubernetes"
 * @returns "/github/repos/kubernetes/kubernetes/kind"
 */
export function repoKindUrl(fullName: string): string {
  return `/github/repos/${fullName}/kind`;
}
