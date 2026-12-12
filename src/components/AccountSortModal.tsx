// src/components/AccountSortModal.tsx

import React from "react";
import { ACCOUNT_SORT_OPTIONS, type AccountSortOption } from "../utils/sortAccounts";
import OptionSheet from "./ui/OptionSheet";

interface AccountSortModalProps {
  visible: boolean;
  currentSort: AccountSortOption;
  onSelect: (option: AccountSortOption) => void;
  onClose: () => void;
}

export default function AccountSortModal({
  visible,
  currentSort,
  onSelect,
  onClose,
}: AccountSortModalProps) {
  return (
    <OptionSheet
      visible={visible}
      title="Sort accounts"
      options={ACCOUNT_SORT_OPTIONS}
      selected={currentSort}
      onSelect={onSelect}
      onClose={onClose}
    />
  );
}
