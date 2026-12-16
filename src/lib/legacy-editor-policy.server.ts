/**
 * The owner has moved management to MonstarX's project workspace.
 * Website accounts must not be treated as MonstarX Owner / Project Admin identities.
 * Keep the legacy RPCs non-writing even when an old tab still has the editor loaded.
 * Native Admin Studio is configured by the platform, not by this app policy.
 */
export function legacyWebsiteWritesAllowed(): boolean {
  return false
}

export const legacyWebsiteReadOnlyMessage =
  'This website dashboard is read-only. Website management belongs in MonstarX → Manage → Admin → Studio. No changes were saved here.'
