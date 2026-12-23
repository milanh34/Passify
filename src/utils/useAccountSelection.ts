// src/utils/useAccountSelection.ts
//
// Which accounts go into a backup or an export, and the ways to change that: one account,
// a whole platform, a group, everything or nothing.

import { useMemo, useState } from "react";
import { useDb } from "../context/DbContext";
import { getPlatformName } from "./platformGroups";
import { sortByName } from "./sortByName";

type Accounts = Record<string, readonly { id: string }[]>;

/** The chosen account ids of each platform. Platforms with none may be left out. */
export type AccountSelection = Readonly<Record<string, ReadonlySet<string>>>;

const NONE: ReadonlySet<string> = new Set();

function everyAccount(database: Accounts, platformIds = Object.keys(database)): AccountSelection {
  return Object.fromEntries(
    platformIds.map((id) => [id, new Set((database[id] ?? []).map((account) => account.id))])
  );
}

/** The selection without accounts that no longer exist. */
function stillThere(selection: AccountSelection, database: Accounts): AccountSelection {
  return Object.fromEntries(
    Object.entries(selection).map(([platformId, chosen]) => [
      platformId,
      new Set(
        (database[platformId] ?? [])
          .filter((account) => chosen.has(account.id))
          .map((account) => account.id)
      ),
    ])
  );
}

export function useAccountSelection(startWith: "all" | "none") {
  const { database, customGroups } = useDb();
  const [selection, setSelection] = useState<AccountSelection>(() =>
    startWith === "all" ? everyAccount(database) : {}
  );
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);

  // When the accounts change, a backup covers everything again.
  const [madeFor, setMadeFor] = useState(database);
  if (madeFor !== database) {
    setMadeFor(database);
    if (startWith === "all") {
      setSelection(everyAccount(database));
      setActiveGroupId(null);
    } else {
      setSelection(stillThere(selection, database));
    }
  }

  const platformIds = useMemo(
    () => sortByName(Object.keys(database), (id) => getPlatformName(id, database[id])),
    [database]
  );
  const total = useMemo(
    () => Object.values(database).reduce((sum, accounts) => sum + accounts.length, 0),
    [database]
  );
  const count = Object.values(selection).reduce((sum, chosen) => sum + chosen.size, 0);

  const togglePlatform = (platformId: string) =>
    setSelection((current) => {
      const accounts = database[platformId] ?? [];
      const allChosen = (current[platformId]?.size ?? 0) === accounts.length;
      return {
        ...current,
        [platformId]: allChosen ? NONE : new Set(accounts.map((account) => account.id)),
      };
    });

  const toggleAccount = (platformId: string, accountId: string) =>
    setSelection((current) => {
      const chosen = new Set(current[platformId]);
      if (!chosen.delete(accountId)) chosen.add(accountId);
      return { ...current, [platformId]: chosen };
    });

  const selectAll = () => {
    setActiveGroupId(null);
    setSelection(everyAccount(database));
  };

  const selectNone = () => {
    setActiveGroupId(null);
    setSelection({});
  };

  /** Chooses exactly the group's platforms. */
  const selectGroup = (groupId: string) => {
    const group = customGroups.find((candidate) => candidate.id === groupId);
    if (!group) return;
    const members = new Set(group.assignedPlatforms);
    setSelection(
      everyAccount(
        database,
        Object.keys(database).filter((id) => members.has(id))
      )
    );
    setActiveGroupId(group.id);
  };

  return {
    platformIds,
    selection,
    count,
    total,
    activeGroupId,
    togglePlatform,
    toggleAccount,
    selectAll,
    selectNone,
    selectGroup,
  };
}

export type AccountChoice = ReturnType<typeof useAccountSelection>;
