// src/utils/pendingGroup.ts
//
// Carries a group from Manage's group bar to the screen that encodes or exports it. Manage
// leaves the request here before switching tab; that tab takes it when it comes into view.

export type GroupAction = "encode" | "export";

let pending: { action: GroupAction; groupId: string } | null = null;

export function requestGroup(action: GroupAction, groupId: string): void {
  pending = { action, groupId };
}

/** The group waiting for this action, if any. Taking it clears it. */
export function takeGroupRequest(action: GroupAction): string | null {
  if (!pending || pending.action !== action) return null;
  const { groupId } = pending;
  pending = null;
  return groupId;
}
