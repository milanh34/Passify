// src/components/SortModal.tsx

import React from "react";
import { SORT_OPTIONS, type SortOption } from "../utils/sortPlatforms";
import OptionSheet from "./ui/OptionSheet";

interface SortModalProps {
  visible: boolean;
  currentSort: SortOption;
  onSelect: (option: SortOption) => void;
  onClose: () => void;
}

export default function SortModal({ visible, currentSort, onSelect, onClose }: SortModalProps) {
  return (
    <OptionSheet
      visible={visible}
      title="Sort platforms"
      options={SORT_OPTIONS}
      selected={currentSort}
      onSelect={onSelect}
      onClose={onClose}
    />
  );
}
