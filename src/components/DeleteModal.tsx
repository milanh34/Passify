// src/components/DeleteModal.tsx

import React from "react";
import ConfirmModal from "./ConfirmModal";

type DeleteModalProps = {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
};

export default function DeleteModal({
  visible,
  onClose,
  onConfirm,
  title,
  description,
}: DeleteModalProps) {
  return (
    <ConfirmModal
      visible={visible}
      title={title}
      message={description}
      confirmText="Delete"
      type="danger"
      onCancel={onClose}
      onConfirm={() => {
        onConfirm();
        onClose();
      }}
    />
  );
}
